using System.ComponentModel.DataAnnotations;
using BookingServis.Domain.Catalog;

namespace BookingServis.Application.Catalog;

public record AccommodationRequest(
    AccommodationType? Type,
    [MaxLength(100)] string? Country,
    [MaxLength(100)] string? City,
    [MaxLength(200)] string? Street,
    [MaxLength(100)] string? Building,
    [MaxLength(20)] string? PostalCode,
    [MaxLength(50)] string? Title,
    [MaxLength(600)] string? Description,
    TimeOnly? CheckInFrom,
    TimeOnly? CheckOutUntil,
    TimeOnly? QuietHoursFrom,
    bool PetsAllowed,
    bool SmokingAllowed,
    bool EventsAllowed,
    [MaxLength(1000)] string? AdditionalRules,
    CheckInMethod? CheckInMethod,
    [MaxLength(1000)] string? CheckInInstructions,
    bool? InstantBook,
    [Range(1, 365)] int? MinNights,
    [Range(1, 365)] int? MaxNights,
    [Range(0, 365)] int? AdvanceNoticeDays,
    CancellationPolicy? CancellationPolicy,
    [MaxLength(100)] string? RegistrationNumber,
    List<Guid>? AmenityIds,
    List<Guid>? TagIds,
    [Range(-90d, 90d)] double? Latitude,
    [Range(-180d, 180d)] double? Longitude
);

public record AccommodationDto(
    Guid Id,
    AccommodationStatus Status,
    DateTime CreatedAt,
    AccommodationType? Type,
    string? Country,
    string? City,
    string? Street,
    string? Building,
    string? PostalCode,
    string? Title,
    string? Description,
    TimeOnly? CheckInFrom,
    TimeOnly? CheckOutUntil,
    TimeOnly? QuietHoursFrom,
    bool PetsAllowed,
    bool SmokingAllowed,
    bool EventsAllowed,
    string? AdditionalRules,
    CheckInMethod? CheckInMethod,
    string? CheckInInstructions,
    bool? InstantBook,
    int? MinNights,
    int? MaxNights,
    int? AdvanceNoticeDays,
    CancellationPolicy? CancellationPolicy,
    string? RegistrationNumber,
    List<AmenityDto> Amenities,
    List<TagDto> Tags,
    List<PhotoDto> Photos,
    double? Latitude,
    double? Longitude
);

public record AmenityDto(
    Guid Id,
    string Code,
    string Name,
    AmenityGroup Group
);

public record TagDto(
    Guid Id,
    string Code,
    string Name,
    TagKind Kind
);
