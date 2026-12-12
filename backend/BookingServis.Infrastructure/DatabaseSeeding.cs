using BookingServis.Infrastructure.Persistence;

namespace BookingServis.Infrastructure;

public static class DatabaseSeeding
{
    public static async Task SeedAsync(this IServiceProvider services)
    {
        await DbInitializer.SeedRolesAsync(services);
        await DbInitializer.SeedAmenitiesAsync(services);
        await DbInitializer.SeedTagsAsync(services);
    }
}
