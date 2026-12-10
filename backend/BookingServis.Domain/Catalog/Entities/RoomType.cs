using System.ComponentModel.DataAnnotations;

namespace BookingServis.Domain.Catalog;

public class RoomType
{
    public Guid Id { get; set; }

    public Guid AccommodationId { get; set; }
    public Accommodation Accommodation { get; set; } = null!;

    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;

    public int? MaxGuests { get; set; }
    public int? Bedrooms { get; set; }
    public int? Beds { get; set; }
    public int? Bathrooms { get; set; }
    public int? SizeSquareMeters { get; set; }

    public decimal? PricePerNight { get; set; }
    public decimal? CleaningFee { get; set; }
    public int? WeekendPremiumPercent { get; set; }
    public int? WeeklyDiscountPercent { get; set; }
    public int? MonthlyDiscountPercent { get; set; }
}