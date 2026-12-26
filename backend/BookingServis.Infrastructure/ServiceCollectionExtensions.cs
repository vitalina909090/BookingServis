using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Abstractions.Storage;
using BookingServis.Application.Catalog;
using BookingServis.Application.Search.Services;
using BookingServis.Application.Wishlists.Services;
using BookingServis.Infrastructure.Identity;
using BookingServis.Infrastructure.Persistence;
using BookingServis.Infrastructure.Storage;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace BookingServis.Infrastructure;

public static class ServiceCollectionExtensions
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
    {
        services.AddDbContext<AppDbContext>(options =>
            options.UseNpgsql(config.GetConnectionString("Default")));

        services.AddIdentityCore<AppUser>(options =>
        {
            options.User.RequireUniqueEmail = true;
            options.Password.RequiredLength = 8;
            options.Password.RequireNonAlphanumeric = true;
            options.Password.RequireDigit = true;
            options.Password.RequireLowercase = true;
            options.Password.RequireUppercase = true;
        })
        .AddRoles<IdentityRole<Guid>>()
        .AddEntityFrameworkStores<AppDbContext>()
        .AddSignInManager();

        services.Configure<JwtOptions>(config.GetSection(JwtOptions.SectionName));
        services.Configure<CloudinaryOptions>(config.GetSection(CloudinaryOptions.SectionName));

        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());
        services.AddScoped<IIdentityService, IdentityService>();
        services.AddScoped<IHostReader, HostReader>();
        services.AddScoped<IPhotoStorage, CloudinaryPhotoStorage>();
        services.AddSingleton<ITokenService, TokenService>();
        services.AddHttpContextAccessor();

        services.AddScoped<IAccommodationService, AccommodationService>();
        services.AddScoped<IRoomTypeService, RoomTypeService>();
        services.AddScoped<IPhotoService, PhotoService>();
        services.AddScoped<IWishlistService, WishlistService>();

        services.AddScoped<IListingSearchService, ListingSearchService>();

        return services;
    }
}
