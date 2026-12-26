using BookingServis.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Abstractions.Persistence;

public interface IAppDbContext
{
    DbSet<Accommodation> Accommodations { get; }
    DbSet<AccommodationPhoto> AccommodationPhotos { get; }
    DbSet<Amenity> Amenities { get; }
    DbSet<Tag> Tags { get; }
    DbSet<RoomType> RoomTypes { get; }
    DbSet<WishlistList> WishlistLists { get; }
    DbSet<WishlistItem> WishlistItems { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
