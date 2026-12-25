using BookingServis.Application.Catalog;
using BookingServis.Domain.Catalog;
using System.ComponentModel.DataAnnotations;

namespace BookingServis.Application.Search.Dtos;

public enum ListingSort { Recommended, PriceAsc, PriceDesc, TopRated }

public enum DestinationKind { Country, City }

public class ListingSearchRequest : IValidatableObject
{
    [MaxLength(100)] public string? Where { get; set; }
    public DateOnly? CheckIn { get; set; }
    public DateOnly? CheckOut { get; set; }
    [Range(0, 16)] public int? Adults { get; set; }
    [Range(0, 16)] public int? Children { get; set; }
    [Range(0, 16)] public int Pets { get; set; }
    public List<AccommodationType>? Types { get; set; }
    [Range(0, 100000)] public decimal? PriceMin { get; set; }
    [Range(0, 100000)] public decimal? PriceMax { get; set; }
    public List<string>? Amenities { get; set; }
    public List<string>? Tags { get; set; }
    public bool InstantBook { get; set; }
    public ListingSort Sort { get; set; } = ListingSort.Recommended;
    [Range(1, 10000)] public int Page { get; set; } = 1;
    [Range(1, 50)] public int PageSize { get; set; } = 12;
    [Range(-90d, 90d)] public double? South { get; set; }
    [Range(-180d, 180d)] public double? West { get; set; }
    [Range(-90d, 90d)] public double? North { get; set; }
    [Range(-180d, 180d)] public double? East { get; set; }

    public int Guests => (Adults ?? 0) + (Children ?? 0);

    public IEnumerable<ValidationResult> Validate(ValidationContext context)
    {
        if (CheckIn.HasValue != CheckOut.HasValue)
            yield return new ValidationResult("Provide both checkIn and checkOut.", [nameof(CheckIn), nameof(CheckOut)]);

        if (CheckIn is { } ci && CheckOut is { } co && co <= ci)
            yield return new ValidationResult("checkOut must be after checkIn.", [nameof(CheckOut)]);

        var earliestAllowed = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-1));
        if (CheckIn is { } c && c < earliestAllowed)
            yield return new ValidationResult("checkIn cannot be in the past.", [nameof(CheckIn)]);

        var sides = new[] { South, West, North, East }.Count(x => x.HasValue);
        if (sides is > 0 and < 4)
            yield return new ValidationResult("Provide all of south, west, north and east.", [nameof(South)]);

        if (South > North)
            yield return new ValidationResult("south must not exceed north.", [nameof(South)]);

        if (Guests > 16)
            yield return new ValidationResult("Up to 16 guests.", [nameof(Adults), nameof(Children)]);

        if (PriceMin is { } min && PriceMax is { } max && min > max)
            yield return new ValidationResult("priceMin must not exceed priceMax.", [nameof(PriceMin)]);
    }
}

public record SearchItemDto(
    Guid Id,
    AccommodationType? Type,
    string? Title,
    string? City,
    string? Country,
    decimal PriceFrom,
    bool InstantBook,
    List<PhotoDto> Photos,
    double? Rating,
    int ReviewsCount
);

public record SearchResultDto(List<SearchItemDto> Items, int Total, int Page, int PageSize);

public record MapPointDto(
    Guid Id,
    double Latitude,
    double Longitude,
    decimal PriceFrom,
    AccommodationType? Type,
    string? Title,
    string? City,
    string? Country,
    string? PhotoUrl
);

public record PriceHistogramDto(decimal Cap, List<int> Counts);

public record DestinationDto(DestinationKind Kind, string Name, string? Country, int StaysCount);