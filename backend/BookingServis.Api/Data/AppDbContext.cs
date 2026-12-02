using BookingServis.Api.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<AppUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<Accommodation> Accommodations => Set<Accommodation>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<Accommodation>(e =>
        {
            e.Property(a => a.Status).HasConversion<string>().HasMaxLength(32);
            e.Property(a => a.Type).HasConversion<string>().HasMaxLength(32);
            e.Property(a => a.CheckInMethod).HasConversion<string>().HasMaxLength(32);
            e.Property(a => a.CancellationPolicy).HasConversion<string>().HasMaxLength(32);

            e.HasOne(a => a.Owner)
                .WithMany()
                .HasForeignKey(a => a.OwnerId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}