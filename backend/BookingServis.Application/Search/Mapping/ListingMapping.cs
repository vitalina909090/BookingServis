using BookingServis.Application.Catalog;
using BookingServis.Domain.Catalog;

namespace BookingServis.Application.Search;

public static class ListingMapping
{
    public static ListingDto ToListingDto(this Accommodation a)
    {
        var amenities = a.Amenities
            .OrderBy(x => x.Group).ThenBy(x => x.SortOrder)
            .Select(x => x.ToDto())
            .ToList();

        var tags = a.Tags
            .OrderBy(x => x.Kind).ThenBy(x => x.SortOrder)
            .Select(x => x.ToDto())
            .ToList();

        var rooms = a.RoomTypes
            .OrderBy(x => x.Name)
            .Select(x => x.ToDto())
            .ToList();

        var photos = a.Photos
            .OrderBy(x => x.SortOrder)
            .Select(x => x.ToDto())
            .ToList();

        return new ListingDto(
            a.Id, a.Type, a.Title, a.Description, a.Country, a.City,
            a.CheckInFrom, a.CheckOutUntil, a.QuietHoursFrom,
            a.PetsAllowed, a.SmokingAllowed, a.EventsAllowed,
            a.AdditionalRules, a.InstantBook, a.MinNights, a.MaxNights,
            a.AdvanceNoticeDays, a.CancellationPolicy,
            amenities, tags, rooms, a.CheckInMethod, photos,
            PublicCoordinates.Round(a.Latitude), PublicCoordinates.Round(a.Longitude));
    }
}
