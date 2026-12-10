using BookingServis.Application.Catalog;
using BookingServis.Domain.Catalog;

namespace BookingServis.Application.Search;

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
