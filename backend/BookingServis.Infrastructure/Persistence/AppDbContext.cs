using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Domain.Catalog;
using BookingServis.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Infrastructure.Persistence;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<AppUser, IdentityRole<Guid>, Guid>(options), IAppDbContext
{
    public DbSet<Accommodation> Accommodations => Set<Accommodation>();
    public DbSet<AccommodationPhoto> AccommodationPhotos => Set<AccommodationPhoto>();
    public DbSet<Amenity> Amenities => Set<Amenity>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<RoomType> RoomTypes => Set<RoomType>();
    public DbSet<WishlistList> WishlistLists => Set<WishlistList>();
    public DbSet<WishlistItem> WishlistItems => Set<WishlistItem>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Accommodation>(e =>
        {
            e.Property(a => a.Status).HasConversion<string>().HasMaxLength(32);
            e.Property(a => a.Type).HasConversion<string>().HasMaxLength(32);
            e.Property(a => a.CheckInMethod).HasConversion<string>().HasMaxLength(32);
            e.Property(a => a.CancellationPolicy).HasConversion<string>().HasMaxLength(32);

            e.HasOne<AppUser>()
                .WithMany()
                .HasForeignKey(a => a.OwnerId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasMany(a => a.Amenities).WithMany();
            e.HasMany(a => a.Tags).WithMany();

            e.HasIndex(a => new { a.Country, a.City }).HasFilter("\"Status\" = 'Published'");
            e.HasIndex(a => new { a.Latitude, a.Longitude }).HasFilter("\"Status\" = 'Published'");
            e.HasIndex(a => a.Type).HasFilter("\"Status\" = 'Published'");
            e.HasIndex(a => a.CreatedAt).HasFilter("\"Status\" = 'Published'");
        });

        builder.Entity<AccommodationPhoto>(e =>
        {
            e.HasOne(p => p.Accommodation)
                .WithMany(a => a.Photos)
                .HasForeignKey(p => p.AccommodationId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(p => new { p.AccommodationId, p.SortOrder });
        });

        builder.Entity<Amenity>(e =>
        {
            e.Property(a => a.Group).HasConversion<string>().HasMaxLength(32);
            e.HasIndex(a => a.Code).IsUnique();
        });

        builder.Entity<Tag>(e =>
        {
            e.Property(t => t.Kind).HasConversion<string>().HasMaxLength(32);
            e.HasIndex(t => t.Code).IsUnique();
        });

        builder.Entity<RoomType>(e =>
        {
            e.Property(r => r.PricePerNight).HasPrecision(10, 2);
            e.Property(r => r.CleaningFee).HasPrecision(10, 2);

            e.HasOne(r => r.Accommodation)
                .WithMany(a => a.RoomTypes)
                .HasForeignKey(r => r.AccommodationId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasIndex(r => new { r.AccommodationId, r.PricePerNight });
        });

        builder.Entity<WishlistList>(e =>
        {
            e.Property(l => l.Name).HasMaxLength(60).IsRequired();

            e.HasOne<AppUser>()
                .WithMany()
                .HasForeignKey(l => l.UserId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(l => l.UserId);
        });

        builder.Entity<WishlistItem>(e =>
        {
            e.HasKey(i => new { i.WishlistListId, i.AccommodationId });

            e.HasOne(i => i.WishlistList)
                .WithMany(l => l.Items)
                .HasForeignKey(i => i.WishlistListId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(i => i.Accommodation)
                .WithMany()
                .HasForeignKey(i => i.AccommodationId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasIndex(i => i.AccommodationId);
        });
    }
}
