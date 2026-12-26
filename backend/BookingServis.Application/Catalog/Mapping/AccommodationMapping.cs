using BookingServis.Application.Common;
using BookingServis.Domain.Catalog;

namespace BookingServis.Application.Catalog;

public static class AccommodationMapping
{
    public static AccommodationDto ToDto(this Accommodation a)
    {
        var amenities = a.Amenities
            .OrderBy(x => x.Group).ThenBy(x => x.SortOrder)
            .Select(x => x.ToDto())
            .ToList();

        var tags = a.Tags
            .OrderBy(x => x.Kind).ThenBy(x => x.SortOrder)
            .Select(x => x.ToDto())
            .ToList();

        var photos = a.Photos
            .OrderBy(x => x.SortOrder)
            .Select(x => x.ToDto())
            .ToList();

        return new AccommodationDto(
            a.Id, a.Status, a.CreatedAt, a.Type,
            a.Country, a.City, a.Street, a.Building, a.PostalCode,
            a.Title, a.Description,
            a.CheckInFrom, a.CheckOutUntil, a.QuietHoursFrom,
            a.PetsAllowed, a.SmokingAllowed, a.EventsAllowed,
            a.AdditionalRules, a.CheckInMethod, a.CheckInInstructions,
            a.InstantBook, a.MinNights, a.MaxNights, a.AdvanceNoticeDays,
            a.CancellationPolicy, a.RegistrationNumber,
            amenities, tags, photos, a.Latitude, a.Longitude);
    }

    public static AmenityDto ToDto(this Amenity a)
    {
        return new AmenityDto(a.Id, a.Code, a.Name, a.Group);
    }

    public static TagDto ToDto(this Tag t)
    {
        return new TagDto(t.Id, t.Code, t.Name, t.Kind);
    }

    public static PhotoDto ToDto(this AccommodationPhoto p)
    {
        return new PhotoDto(p.Id, p.Url, p.SortOrder);
    }

    public static void CopyFrom(this Accommodation a, AccommodationRequest r)
    {
        a.Type = r.Type;
        a.Country = r.Country.Clean();
        a.City = r.City.Clean();
        a.Street = r.Street.Clean();
        a.Building = r.Building.Clean();
        a.PostalCode = r.PostalCode.Clean();
        a.Latitude = r.Latitude;
        a.Longitude = r.Longitude;
        a.Title = r.Title.Clean();
        a.Description = r.Description.Clean();
        a.CheckInFrom = r.CheckInFrom;
        a.CheckOutUntil = r.CheckOutUntil;
        a.QuietHoursFrom = r.QuietHoursFrom;
        a.PetsAllowed = r.PetsAllowed;
        a.SmokingAllowed = r.SmokingAllowed;
        a.EventsAllowed = r.EventsAllowed;
        a.AdditionalRules = r.AdditionalRules.Clean();
        a.CheckInMethod = r.CheckInMethod;
        a.CheckInInstructions = r.CheckInInstructions.Clean();
        a.InstantBook = r.InstantBook;
        a.MinNights = r.MinNights;
        a.MaxNights = r.MaxNights;
        a.AdvanceNoticeDays = r.AdvanceNoticeDays;
        a.CancellationPolicy = r.CancellationPolicy;
        a.RegistrationNumber = r.RegistrationNumber.Clean();
    }
}
