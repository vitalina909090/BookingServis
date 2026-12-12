using BookingServis.Domain.Catalog;

namespace BookingServis.Application.Catalog;

public static class RoomTypeMapping
{
    public static RoomTypeDto ToDto(this RoomType r)
    {
        return new RoomTypeDto(
            r.Id, r.AccommodationId, r.Name, r.Quantity,
            r.MaxGuests, r.Bedrooms, r.Beds, r.Bathrooms, r.SizeSquareMeters,
            r.PricePerNight, r.CleaningFee,
            r.WeekendPremiumPercent, r.WeeklyDiscountPercent, r.MonthlyDiscountPercent);
    }

    public static void CopyFrom(this RoomType r, RoomTypeRequest request)
    {
        r.Name = request.Name.Trim();
        r.Quantity = request.Quantity;
        r.MaxGuests = request.MaxGuests;
        r.Bedrooms = request.Bedrooms;
        r.Beds = request.Beds;
        r.Bathrooms = request.Bathrooms;
        r.SizeSquareMeters = request.SizeSquareMeters;
        r.PricePerNight = request.PricePerNight;
        r.CleaningFee = request.CleaningFee;
        r.WeekendPremiumPercent = request.WeekendPremiumPercent;
        r.WeeklyDiscountPercent = request.WeeklyDiscountPercent;
        r.MonthlyDiscountPercent = request.MonthlyDiscountPercent;
    }
}
