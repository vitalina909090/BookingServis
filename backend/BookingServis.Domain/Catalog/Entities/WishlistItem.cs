namespace BookingServis.Domain.Catalog;

// A stay saved into one wishlist. One row per list and accommodation.
// The same stay can sit in several lists.
public class WishlistItem
{
    public Guid WishlistListId { get; set; }
    public WishlistList WishlistList { get; set; } = null!;

    public Guid AccommodationId { get; set; }
    public Accommodation Accommodation { get; set; } = null!;

    public DateTime CreatedAt { get; set; }
}
