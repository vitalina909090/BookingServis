using BookingServis.Domain.Catalog;
using BookingServis.Domain.Common;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace BookingServis.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task SeedRolesAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();

        foreach (var role in Roles.All)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole<Guid>(role));
            }
        }
    }

    public static async Task SeedAmenitiesAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        (string Code, string Name, AmenityGroup Group)[] defaults =
        [
            ("wifi", "Wi-Fi", AmenityGroup.Essentials),
            ("kitchen", "Kitchen", AmenityGroup.Essentials),
            ("washer", "Washer", AmenityGroup.Essentials),
            ("air-conditioning", "Air conditioning", AmenityGroup.Essentials),
            ("heating", "Heating", AmenityGroup.Essentials),
            ("workspace", "Workspace", AmenityGroup.Essentials),
            ("tv", "TV", AmenityGroup.Essentials),

            ("pool", "Pool", AmenityGroup.Standout),
            ("hot-tub", "Hot tub", AmenityGroup.Standout),
            ("fireplace", "Fireplace", AmenityGroup.Standout),
            ("sauna", "Sauna", AmenityGroup.Standout),
            ("panoramic-view", "Panoramic view", AmenityGroup.Standout),
            ("free-parking", "Free parking", AmenityGroup.Standout),

            ("smoke-alarm", "Smoke alarm", AmenityGroup.Safety),
            ("first-aid-kit", "First aid kit", AmenityGroup.Safety),
            ("fire-extinguisher", "Fire extinguisher", AmenityGroup.Safety),
            ("co-alarm", "Carbon monoxide alarm", AmenityGroup.Safety)
        ];

        var existing = (await db.Amenities.Select(a => a.Code).ToListAsync()).ToHashSet();

        for (var i = 0; i < defaults.Length; i++)
        {
            var (code, name, group) = defaults[i];

            if (existing.Contains(code))
                continue;

            db.Amenities.Add(new Amenity
            {
                Id = Guid.NewGuid(),
                Code = code,
                Name = name,
                Group = group,
                SortOrder = i
            });
        }

        await db.SaveChangesAsync();
    }

    public static async Task SeedTagsAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        (string Code, string Name, TagKind Kind)[] defaults =
        [
            ("by-the-sea", "By the sea", TagKind.Surrounding),
            ("mountains", "Mountains", TagKind.Surrounding),
            ("city", "City", TagKind.Surrounding),
            ("forest", "Forest", TagKind.Surrounding),
            ("lake", "Lake", TagKind.Surrounding),
            ("desert", "Desert", TagKind.Surrounding),

            ("peaceful", "Peaceful", TagKind.Highlight),
            ("family-friendly", "Family-friendly", TagKind.Highlight),
            ("central", "Central", TagKind.Highlight),
            ("stylish", "Stylish", TagKind.Highlight),
            ("unique", "Unique", TagKind.Highlight),
            ("great-views", "Great views", TagKind.Highlight),
            ("spacious", "Spacious", TagKind.Highlight)
        ];

        var existing = (await db.Tags.Select(t => t.Code).ToListAsync()).ToHashSet();

        for (var i = 0; i < defaults.Length; i++)
        {
            var (code, name, kind) = defaults[i];

            if (existing.Contains(code))
                continue;

            db.Tags.Add(new Tag
            {
                Id = Guid.NewGuid(),
                Code = code,
                Name = name,
                Kind = kind,
                SortOrder = i
            });
        }

        await db.SaveChangesAsync();
    }
}