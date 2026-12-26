using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Catalog;
using BookingServis.Application.Search.Dtos;
using BookingServis.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Search.Services;

public interface IListingSearchService
{
    Task<SearchResultDto> SearchAsync(ListingSearchRequest request, CancellationToken ct);
    Task<List<MapPointDto>> MapAsync(ListingSearchRequest request, CancellationToken ct);
    Task<PriceHistogramDto> PriceHistogramAsync(ListingSearchRequest request, CancellationToken ct);
    Task<List<DestinationDto>> DestinationsAsync(string? q, CancellationToken ct);
}

public class ListingSearchService(IAppDbContext db) : IListingSearchService
{
    private const int MapPointsLimit = 200;

    private const int HistogramBuckets = 20;
    private const decimal HistogramCap = 250m;

    private const int TopCountriesLimit = 6;
    private const int CountrySuggestionsLimit = 4;
    private const int CitySuggestionsLimit = 6;

    private sealed class Row
    {
        public Accommodation A { get; init; } = null!;
        public decimal? MinPrice { get; init; }
    }

    public async Task<SearchResultDto> SearchAsync(ListingSearchRequest r, CancellationToken ct)
    {
        var rows = Build(r, applyPrice: true);

        var ordered = r.Sort switch
        {
            ListingSort.PriceAsc => rows
                .OrderBy(x => x.MinPrice)
                .ThenByDescending(x => x.A.CreatedAt)
                .ThenBy(x => x.A.Id),

            ListingSort.PriceDesc => rows
                .OrderByDescending(x => x.MinPrice)
                .ThenByDescending(x => x.A.CreatedAt)
                .ThenBy(x => x.A.Id),

            _ => rows
                .OrderByDescending(x => x.A.CreatedAt)
                .ThenBy(x => x.A.Id),
        };

        var total = await rows.CountAsync(ct);

        var items = await ordered
            .Skip((r.Page - 1) * r.PageSize)
            .Take(r.PageSize)
            .Select(x => new SearchItemDto(
                x.A.Id,
                x.A.Type,
                x.A.Title,
                x.A.City,
                x.A.Country,
                x.MinPrice!.Value,
                x.A.InstantBook == true,
                x.A.Photos
                    .OrderBy(p => p.SortOrder)
                    .Take(5)
                    .Select(p => new PhotoDto(p.Id, p.Url, p.SortOrder))
                    .ToList(),
                null,
                0))
            .ToListAsync(ct);

        return new SearchResultDto(items, total, r.Page, r.PageSize);
    }

    public async Task<List<MapPointDto>> MapAsync(ListingSearchRequest r, CancellationToken ct)
    {
        var points = await Build(r, applyPrice: true)
            .Where(x => x.A.Latitude != null && x.A.Longitude != null)
            .OrderByDescending(x => x.A.CreatedAt)
            .ThenBy(x => x.A.Id)
            .Take(MapPointsLimit)
            .Select(x => new MapPointDto(
                x.A.Id,
                x.A.Latitude!.Value,
                x.A.Longitude!.Value,
                x.MinPrice!.Value,
                x.A.Type,
                x.A.Title,
                x.A.City,
                x.A.Country,
                x.A.Photos
                    .OrderBy(p => p.SortOrder)
                    .Select(p => p.Url)
                    .FirstOrDefault()))
            .ToListAsync(ct);

        return points
            .Select(p => p with
            {
                Latitude = Math.Round(p.Latitude, 3),
                Longitude = Math.Round(p.Longitude, 3),
            })
            .ToList();
    }

    public async Task<PriceHistogramDto> PriceHistogramAsync(ListingSearchRequest r, CancellationToken ct)
    {
        var prices = await Build(r, applyPrice: false)
            .Select(x => x.MinPrice!.Value)
            .ToListAsync(ct);

        var step = HistogramCap / HistogramBuckets;
        var counts = new int[HistogramBuckets];

        foreach (var p in prices)
        {
            var bucket = (int)(p / step);
            counts[Math.Clamp(bucket, 0, HistogramBuckets - 1)]++;
        }

        return new PriceHistogramDto(HistogramCap, counts.ToList());
    }

    public async Task<List<DestinationDto>> DestinationsAsync(string? q, CancellationToken ct)
    {
        var published = db.Accommodations.Where(a =>
            a.Status == AccommodationStatus.Published && a.Country != null && a.City != null);

        if (string.IsNullOrWhiteSpace(q))
        {
            var top = await published
                .GroupBy(a => a.Country!.ToLower())
                .Select(g => new { Name = g.Min(a => a.Country!), Count = g.Count() })
                .OrderByDescending(x => x.Count).ThenBy(x => x.Name)
                .Take(TopCountriesLimit)
                .ToListAsync(ct);

            return top
                .Select(x => new DestinationDto(DestinationKind.Country, x.Name, null, x.Count))
                .ToList();
        }

        var term = q.Trim().ToLower();

        var countries = await published
            .Where(a => a.Country!.ToLower().Contains(term))
            .GroupBy(a => a.Country!.ToLower())
            .Select(g => new { Name = g.Min(a => a.Country!), Count = g.Count() })
            .OrderByDescending(x => x.Count).ThenBy(x => x.Name)
            .Take(CountrySuggestionsLimit)
            .ToListAsync(ct);

        var cities = await published
            .Where(a => a.City!.ToLower().Contains(term))
            .GroupBy(a => new { City = a.City!.ToLower(), Country = a.Country!.ToLower() })
            .Select(g => new
            {
                Name = g.Min(a => a.City!),
                Country = g.Min(a => a.Country!),
                Count = g.Count(),
            })
            .OrderByDescending(x => x.Count).ThenBy(x => x.Name)
            .Take(CitySuggestionsLimit)
            .ToListAsync(ct);

        return
        [
            .. countries.Select(x => new DestinationDto(DestinationKind.Country, x.Name, null, x.Count)),
            .. cities.Select(x => new DestinationDto(DestinationKind.City, x.Name, x.Country, x.Count)),
        ];
    }

    private IQueryable<Row> Build(ListingSearchRequest r, bool applyPrice)
    {
        var q = db.Accommodations.Where(a => a.Status == AccommodationStatus.Published);

        if (!string.IsNullOrWhiteSpace(r.Where))
        {
            var parts = r.Where
                .Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
                .Select(p => p.ToLower())
                .ToList();

            if (parts.Count == 1)
            {
                var term = parts[0];
                q = q.Where(a =>
                    (a.City != null && a.City.ToLower().Contains(term)) ||
                    (a.Country != null && a.Country.ToLower().Contains(term)));
            }
            else if (parts.Count > 1)
            {
                var city = parts[0];
                var country = parts[^1];
                q = q.Where(a =>
                    a.City != null && a.City.ToLower().Contains(city) &&
                    a.Country != null && a.Country.ToLower().Contains(country));
            }
        }

        if (r is { South: { } south, West: { } west, North: { } north, East: { } east })
        {
            q = q.Where(a => a.Latitude >= south && a.Latitude <= north);
            q = west <= east
                ? q.Where(a => a.Longitude >= west && a.Longitude <= east)
                : q.Where(a => a.Longitude >= west || a.Longitude <= east);
        }

        if (r.CheckIn is { } checkIn && r.CheckOut is { } checkOut)
        {
            var nights = checkOut.DayNumber - checkIn.DayNumber;
            var leadDays = checkIn.DayNumber - DateOnly.FromDateTime(DateTime.UtcNow).DayNumber;

            q = q.Where(a =>
                (a.MinNights == null || a.MinNights <= nights) &&
                (a.MaxNights == null || a.MaxNights >= nights) &&
                (a.AdvanceNoticeDays == null || a.AdvanceNoticeDays <= leadDays));
        }

        if (r.Types is { Count: > 0 } types)
        {
            var distinctTypes = types.Distinct().ToList();
            q = q.Where(a => a.Type != null && distinctTypes.Contains(a.Type.Value));
        }

        if (r.Pets > 0)
            q = q.Where(a => a.PetsAllowed);

        if (r.InstantBook)
            q = q.Where(a => a.InstantBook == true);

        foreach (var code in Normalize(r.Amenities))
        {
            var c = code;
            q = q.Where(a => a.Amenities.Any(x => x.Code == c));
        }

        var tagCodes = Normalize(r.Tags);
        if (tagCodes.Count > 0)
            q = q.Where(a => a.Tags.Any(t => tagCodes.Contains(t.Code)));

        var guests = r.Guests;
        var rows = q
            .Select(a => new Row
            {
                A = a,
                MinPrice = a.RoomTypes
                    .Where(rt => rt.PricePerNight != null
                                 && rt.Quantity >= 1
                                 && (guests == 0 || rt.MaxGuests == null || rt.MaxGuests >= guests))
                    .Min(rt => rt.PricePerNight),
            })
            .Where(x => x.MinPrice != null);

        if (applyPrice)
        {
            if (r.PriceMin is { } min) rows = rows.Where(x => x.MinPrice >= min);
            if (r.PriceMax is { } max) rows = rows.Where(x => x.MinPrice <= max);
        }

        return rows;
    }

    private static List<string> Normalize(List<string>? codes) =>
        codes?
            .Where(c => !string.IsNullOrWhiteSpace(c))
            .Select(c => c.Trim())
            .Distinct()
            .ToList()
        ?? [];
}