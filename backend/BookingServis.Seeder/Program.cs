using BookingServis.Infrastructure;
using BookingServis.Infrastructure.Persistence;
using BookingServis.Seeder;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = Host.CreateApplicationBuilder(args);

// Test data is for local development only. Production must never get it,
// so the tool refuses to run unless the environment is explicitly Development.
if (!builder.Environment.IsDevelopment())
{
    Console.Error.WriteLine("Seeder runs only in Development. Set DOTNET_ENVIRONMENT=Development.");
    return 1;
}

builder.Configuration.AddJsonFile(
    Path.Combine(AppContext.BaseDirectory, "appsettings.Development.json"), optional: false);

// Identity's SignInManager needs the authentication scheme provider, even though nothing signs in here
builder.Services.AddAuthentication();
builder.Services.AddInfrastructure(builder.Configuration);

using var host = builder.Build();
using var scope = host.Services.CreateScope();
var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

await db.Database.MigrateAsync();
// Roles, amenities and tags are needed before listings can reference them
await host.Services.SeedAsync();

if (await db.Accommodations.AnyAsync())
{
    Console.WriteLine("Listings already exist, nothing to do. Drop the database to reseed.");
    return 0;
}

await new TestDataSeeder(scope.ServiceProvider).RunAsync();
return 0;
