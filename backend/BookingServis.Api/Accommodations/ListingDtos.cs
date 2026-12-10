using BookingServis.Api.Entities;

namespace BookingServis.Api.Accommodations;

public record ListingDto(
    Guid Id,
    AccommodationType? Type,
    string? Title,
    string? Description,
    string? Country,
    string? City,
    TimeOnly? CheckInFrom,
    TimeOnly? CheckOutUntil,
    TimeOnly? QuietHoursFrom,
    bool PetsAllowed,
    bool SmokingAllowed,
    bool EventsAllowed,
    string? AdditionalRules,
    bool? InstantBook,
    int? MinNights,
    int? MaxNights,
    int? AdvanceNoticeDays,
    CancellationPolicy? CancellationPolicy,
    List<AmenityDto> Amenities,
    List<TagDto> Tags,
    List<RoomTypeDto> RoomTypes
);