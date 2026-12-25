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
    List<RoomTypeDto> RoomTypes,
    CheckInMethod? CheckInMethod,
    List<PhotoDto> Photos,
    double? Latitude,
    double? Longitude
);

public record TypeCountDto(AccommodationType Type, int Count);

public record ListingStatsDto(int Total, int Countries, List<TypeCountDto> ByType);

public record HostDto(string Name, int ListingsCount, DateTime MemberSince);

public record ReviewDto(
    Guid Id,
    string AuthorName,
    int Rating,
    string Text,
    DateTime CreatedAt,
    string? OwnerReply
);

public record ReviewsDto(int Count, double? Average, List<ReviewDto> Items)
{
    public static ReviewsDto Empty => new(0, null, new List<ReviewDto>());
}

public record ListingDetailDto(ListingDto Listing, HostDto Host, ReviewsDto Reviews);
