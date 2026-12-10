using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Common;
using BookingServis.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Catalog;

public class AccommodationService(IAppDbContext db) : IAccommodationService
{
    private const int MaxHighlights = 2;

    public async Task<AccommodationDto> CreateAsync(Guid ownerId, AccommodationRequest request, CancellationToken ct)
    {
        var (amenities, tags) = await ValidateAsync(request, ct);

        var item = new Accommodation { Id = Guid.NewGuid(), OwnerId = ownerId };
        Apply(item, request);
        item.Amenities = amenities;
        item.Tags = tags;

        db.Accommodations.Add(item);
        await db.SaveChangesAsync(ct);

        return ToDto(item);
    }

    public async Task<AccommodationDto?> UpdateAsync(Guid ownerId, Guid id, AccommodationRequest request, CancellationToken ct)
    {
        var item = await FindMineAsync(ownerId, id, ct);
        if (item is null)
            return null;

        var (amenities, tags) = await ValidateAsync(request, ct);

        Apply(item, request);
        item.Amenities = amenities;
        item.Tags = tags;

        if (item.Status == AccommodationStatus.Published)
        {
            var missing = PublishRules.FindMissing(item, item.RoomTypes);
            if (missing.Count > 0)
                throw new PublishValidationException(missing);
        }

        await db.SaveChangesAsync(ct);

        return ToDto(item);
    }

    public async Task<bool> DeleteAsync(Guid ownerId, Guid id, CancellationToken ct)
    {
        var item = await FindMineAsync(ownerId, id, ct);
        if (item is null)
            return false;

        if (item.Status != AccommodationStatus.Draft)
            throw new BusinessRuleException("Only draft listings can be deleted");

        db.Accommodations.Remove(item);
        await db.SaveChangesAsync(ct);

        return true;
    }

    public async Task<List<AccommodationDto>> GetMineAsync(Guid ownerId, CancellationToken ct)
    {
        var items = await db.Accommodations
            .AsNoTracking()
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Where(a => a.OwnerId == ownerId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        return items.Select(ToDto).ToList();
    }

    public async Task<AccommodationDto?> GetByIdAsync(Guid ownerId, Guid id, CancellationToken ct)
    {
        var item = await FindMineAsync(ownerId, id, ct);
        return item is null ? null : ToDto(item);
    }

    public async Task PublishAsync(Guid ownerId, Guid id, CancellationToken ct)
    {
        var item = await db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id && a.OwnerId == ownerId, ct)
            ?? throw new NotFoundException();

        var missing = PublishRules.FindMissing(item, item.RoomTypes);
        if (missing.Count > 0)
            throw new PublishValidationException(missing);

        item.Status = AccommodationStatus.Published;
        await db.SaveChangesAsync(ct);
    }

    // Общая проверка для Create и Update
    private async Task<(List<Amenity> Amenities, List<Tag> Tags)> ValidateAsync(
        AccommodationRequest request, CancellationToken ct)
    {
        if (!NightsAreValid(request))
            throw new BusinessRuleException("Мінімум ночей не може бути більшим за максимум");

        var amenities = await LoadAmenitiesAsync(request.AmenityIds, ct)
            ?? throw new BusinessRuleException("Some selected amenities do not exist");

        var tags = await LoadTagsAsync(request.TagIds, ct)
            ?? throw new BusinessRuleException("Some selected tags do not exist");

        if (!HighlightsWithinLimit(tags))
            throw new BusinessRuleException("You can choose up to 2 highlights");

        return (amenities, tags);
    }

    private static bool NightsAreValid(AccommodationRequest r) =>
        r.MinNights is null || r.MaxNights is null || r.MinNights <= r.MaxNights;

    private async Task<List<Amenity>?> LoadAmenitiesAsync(List<Guid>? ids, CancellationToken ct)
    {
        var distinct = ids?.Distinct().ToList() ?? [];
        if (distinct.Count == 0)
            return [];

        var found = await db.Amenities
            .Where(a => a.IsActive && distinct.Contains(a.Id))
            .ToListAsync(ct);

        return found.Count == distinct.Count ? found : null;
    }

    private async Task<List<Tag>?> LoadTagsAsync(List<Guid>? ids, CancellationToken ct)
    {
        var distinct = ids?.Distinct().ToList() ?? [];
        if (distinct.Count == 0)
            return [];

        var found = await db.Tags
            .Where(t => t.IsActive && distinct.Contains(t.Id))
            .ToListAsync(ct);

        return found.Count == distinct.Count ? found : null;
    }

    private static bool HighlightsWithinLimit(List<Tag> tags) =>
        tags.Count(t => t.Kind == TagKind.Highlight) <= MaxHighlights;

    private Task<Accommodation?> FindMineAsync(Guid ownerId, Guid id, CancellationToken ct) =>
        db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id && a.OwnerId == ownerId, ct);

    private static void Apply(Accommodation a, AccommodationRequest r)
    {
        a.Type = r.Type;
        a.Country = r.Country?.Trim();
        a.City = r.City?.Trim();
        a.Street = r.Street?.Trim();
        a.Building = r.Building?.Trim();
        a.PostalCode = r.PostalCode?.Trim();
        a.Title = r.Title?.Trim();
        a.Description = r.Description?.Trim();
        a.CheckInFrom = r.CheckInFrom;
        a.CheckOutUntil = r.CheckOutUntil;
        a.QuietHoursFrom = r.QuietHoursFrom;
        a.PetsAllowed = r.PetsAllowed;
        a.SmokingAllowed = r.SmokingAllowed;
        a.EventsAllowed = r.EventsAllowed;
        a.AdditionalRules = r.AdditionalRules?.Trim();
        a.CheckInMethod = r.CheckInMethod;
        a.CheckInInstructions = r.CheckInInstructions?.Trim();
        a.InstantBook = r.InstantBook;
        a.MinNights = r.MinNights;
        a.MaxNights = r.MaxNights;
        a.AdvanceNoticeDays = r.AdvanceNoticeDays;
        a.CancellationPolicy = r.CancellationPolicy;
        a.RegistrationNumber = r.RegistrationNumber?.Trim();
    }

    private static AccommodationDto ToDto(Accommodation a) => new(
        a.Id, a.Status, a.CreatedAt, a.Type,
        a.Country, a.City, a.Street, a.Building, a.PostalCode,
        a.Title, a.Description,
        a.CheckInFrom, a.CheckOutUntil, a.QuietHoursFrom,
        a.PetsAllowed, a.SmokingAllowed, a.EventsAllowed,
        a.AdditionalRules, a.CheckInMethod, a.CheckInInstructions,
        a.InstantBook, a.MinNights, a.MaxNights, a.AdvanceNoticeDays,
        a.CancellationPolicy, a.RegistrationNumber,
        a.Amenities
            .OrderBy(x => x.Group).ThenBy(x => x.SortOrder)
            .Select(x => new AmenityDto(x.Id, x.Code, x.Name, x.Group))
            .ToList(),
        a.Tags
            .OrderBy(x => x.Kind).ThenBy(x => x.SortOrder)
            .Select(x => new TagDto(x.Id, x.Code, x.Name, x.Kind))
            .ToList());
}
