using BookingServis.Api.Entities;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Accommodations;

public static class PublishRules
{
    public static List<string> FindMissing(Accommodation a, IReadOnlyCollection<RoomType> rooms)
    {
        var missing = new List<string>();

        void Require(bool filled, string name)
        {
            if (!filled) missing.Add(name);
        }

        Require(a.Type is not null, "Property type");
        Require(!string.IsNullOrWhiteSpace(a.Country), "Country");
        Require(!string.IsNullOrWhiteSpace(a.City), "City");
        Require(!string.IsNullOrWhiteSpace(a.Street), "Street");
        Require(!string.IsNullOrWhiteSpace(a.PostalCode), "Postal code");
        Require(!string.IsNullOrWhiteSpace(a.Title), "Title");
        Require(!string.IsNullOrWhiteSpace(a.Description), "Description");
        Require(a.Amenities.Count > 0, "Amenities");
        Require(a.CheckInFrom is not null, "Check-in time");
        Require(a.CheckOutUntil is not null, "Checkout time");
        Require(a.CheckInMethod is not null, "Check-in method");
        Require(a.InstantBook is not null, "Booking method");
        Require(a.MinNights is not null, "Minimum nights");
        Require(a.MaxNights is not null, "Maximum nights");
        Require(a.AdvanceNoticeDays is not null, "Advance notice");
        Require(a.CancellationPolicy is not null, "Cancellation policy");
        Require(rooms.Count > 0, "At least one room type");
        Require(rooms.All(IsRoomComplete), "Room type details");

        return missing;
    }

    public static ValidationProblemDetails ToProblem(List<string> missing) =>
        new(new Dictionary<string, string[]> { ["missing"] = [.. missing] })
        {
            Title = "The listing is not complete"
        };

    private static bool IsRoomComplete(RoomType r) =>
        r.MaxGuests is not null &&
        r.Bedrooms is not null &&
        r.Beds is not null &&
        r.Bathrooms is not null &&
        r.PricePerNight is not null;
}