using System.ComponentModel.DataAnnotations;

namespace BookingServis.Application.Catalog;

public record RoomTypeRequest(
    [Required, MaxLength(100)] string Name,
    [Range(1, 1000)] int Quantity,
    [Range(1, 50)] int? MaxGuests,
    [Range(0, 50)] int? Bedrooms,
    [Range(0, 100)] int? Beds,
    [Range(0, 50)] int? Bathrooms,
    [Range(1, 100000)] int? SizeSquareMeters,
    [Range(0.01, 100000)] decimal? PricePerNight,
    [Range(0, 100000)] decimal? CleaningFee,
    [Range(0, 100)] int? WeekendPremiumPercent,
    [Range(0, 100)] int? WeeklyDiscountPercent,
    [Range(0, 100)] int? MonthlyDiscountPercent
);

public record RoomTypeDto(
    Guid Id,
    Guid AccommodationId,
    string Name,
    int Quantity,
    int? MaxGuests,
    int? Bedrooms,
    int? Beds,
    int? Bathrooms,
    int? SizeSquareMeters,
    decimal? PricePerNight,
    decimal? CleaningFee,
    int? WeekendPremiumPercent,
    int? WeeklyDiscountPercent,
    int? MonthlyDiscountPercent
);