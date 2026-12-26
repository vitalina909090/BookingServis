namespace BookingServis.Domain.Catalog;

// A named wishlist owned by a traveler, for example "Weekend" or "Summer 2027".
public class WishlistList
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Name { get; set; } = null!;
    public DateTime CreatedAt { get; set; }

    public List<WishlistItem> Items { get; set; } = [];
}
