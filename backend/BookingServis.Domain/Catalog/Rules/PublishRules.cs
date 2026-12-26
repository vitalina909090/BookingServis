namespace BookingServis.Domain.Catalog;

public static class PublishRules
{
    public static List<string> FindMissing(Accommodation a, IReadOnlyCollection<RoomType> rooms)
    {
        var missing = new List<string>();

        if (a.Type is null)
            missing.Add("Property type");
        if (string.IsNullOrWhiteSpace(a.Country))
            missing.Add("Country");
        if (string.IsNullOrWhiteSpace(a.City))
            missing.Add("City");
        if (string.IsNullOrWhiteSpace(a.Street))
            missing.Add("Street");
        if (string.IsNullOrWhiteSpace(a.PostalCode))
            missing.Add("Postal code");
        if (a.Latitude is null || a.Longitude is null)
            missing.Add("Map location");
        if (string.IsNullOrWhiteSpace(a.Title))
            missing.Add("Title");
        if (string.IsNullOrWhiteSpace(a.Description))
            missing.Add("Description");
        if (a.Amenities.Count == 0)
            missing.Add("Amenities");
        if (a.Photos.Count < PhotoRules.MinToPublish)
            missing.Add($"At least {PhotoRules.MinLabel}");
        if (a.CheckInFrom is null)
            missing.Add("Check-in time");
        if (a.CheckOutUntil is null)
            missing.Add("Checkout time");
        if (a.CheckInMethod is null)
            missing.Add("Check-in method");
        if (a.InstantBook is null)
            missing.Add("Booking method");
        if (a.MinNights is null)
            missing.Add("Minimum nights");
        if (a.MaxNights is null)
            missing.Add("Maximum nights");
        if (a.AdvanceNoticeDays is null)
            missing.Add("Advance notice");
        if (a.CancellationPolicy is null)
            missing.Add("Cancellation policy");
        if (rooms.Count == 0)
            missing.Add("At least one room type");
        if (rooms.Any(r => !IsRoomComplete(r)))
            missing.Add("Room type details");

        return missing;
    }

    private static bool IsRoomComplete(RoomType r)
    {
        return r.MaxGuests is not null
            && r.Bedrooms is not null
            && r.Beds is not null
            && r.Bathrooms is not null
            && r.PricePerNight is not null;
    }
}
