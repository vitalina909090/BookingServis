namespace BookingServis.Domain.Catalog;

// A traveler's saved accommodation (wishlist). One row per user and accommodation.
public class Favorite
{
    public Guid UserId { get; set; }

    public Guid AccommodationId { get; set; }
    public Accommodation Accommodation { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
}
