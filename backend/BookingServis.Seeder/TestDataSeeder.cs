using Bogus;
using BookingServis.Domain.Catalog;
using BookingServis.Domain.Common;
using BookingServis.Infrastructure.Identity;
using BookingServis.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace BookingServis.Seeder;

// Fills an empty development database with random but realistic test data.
// Every generated account shares one password, so any of them can be used to log in.
internal sealed class TestDataSeeder(IServiceProvider services)
{
    private const string Password = "Test!Passw0rd1";
    private const int OwnerCount = 5;
    private const int TravelerCount = 8;
    private const int PublishedCount = 24;
    private const int DraftCount = 3;
    private const int MaxHighlights = 2; // same limit AccommodationService enforces

    private static readonly string[] Cities =
        ["Lviv", "Kyiv", "Odesa", "Kharkiv", "Dnipro", "Ivano-Frankivsk", "Chernivtsi", "Uzhhorod"];
    private static readonly string[] Adjectives = ["Cozy", "Sunny", "Quiet", "Modern", "Central", "Lakeside"];
    private static readonly string[] RoomNames = ["Double room", "Studio", "Family room", "Twin room"];

    private readonly Faker faker = new();

    public async Task RunAsync()
    {
        var db = services.GetRequiredService<AppDbContext>();
        var users = services.GetRequiredService<UserManager<AppUser>>();

        var owners = await CreateUsersAsync(users, Roles.Owner, OwnerCount);
        var travelers = await CreateUsersAsync(users, Roles.Traveler, TravelerCount);

        var amenities = await db.Amenities.ToListAsync();
        var tags = await db.Tags.ToListAsync();

        var listings = new List<Accommodation>();
        for (var i = 0; i < PublishedCount + DraftCount; i++)
        {
            var owner = owners[i % owners.Count];
            listings.Add(CreateListing(owner.Id, published: i < PublishedCount, amenities, tags));
        }
        db.Accommodations.AddRange(listings);

        var published = listings.Where(l => l.Status == AccommodationStatus.Published).ToList();
        foreach (var traveler in travelers)
        {
            foreach (var listing in faker.Random.ListItems(published, faker.Random.Int(1, 4)).ToList())
            {
                db.Favorites.Add(new Favorite
                {
                    UserId = traveler.Id,
                    AccommodationId = listing.Id,
                    CreatedAt = DateTime.UtcNow
                });
            }
        }

        await db.SaveChangesAsync();

        Console.WriteLine($"Created {owners.Count} owners, {travelers.Count} travelers, " +
                          $"{PublishedCount} published and {DraftCount} draft listings.");
        Console.WriteLine($"Log in as {owners[0].Email} (owner) or {travelers[0].Email} (traveler).");
        Console.WriteLine($"Password for every seeded account: {Password}");
    }

    private async Task<List<AppUser>> CreateUsersAsync(UserManager<AppUser> users, string role, int count)
    {
        var created = new List<AppUser>();
        for (var i = 1; i <= count; i++)
        {
            // Readable prefix plus a short random suffix, so a rerun never collides on email
            var suffix = Guid.NewGuid().ToString("N")[..6];
            var email = $"{role.ToLowerInvariant()}{i}-{suffix}@example.com";
            var user = new AppUser
            {
                Id = Guid.NewGuid(),
                UserName = email,
                Email = email,
                EmailConfirmed = true,
                FirstName = faker.Name.FirstName(),
                LastName = faker.Name.LastName(),
                CreatedAt = DateTime.UtcNow
            };

            var result = await users.CreateAsync(user, Password);
            if (!result.Succeeded)
                throw new InvalidOperationException(
                    $"Could not create {email}: {string.Join("; ", result.Errors.Select(e => e.Description))}");

            await users.AddToRoleAsync(user, role);
            created.Add(user);
        }

        return created;
    }

    private Accommodation CreateListing(Guid ownerId, bool published, List<Amenity> amenities, List<Tag> tags)
    {
        var id = Guid.NewGuid();
        var type = faker.Random.Enum<AccommodationType>();
        var city = faker.Random.ArrayElement(Cities);

        return new Accommodation
        {
            Id = id,
            OwnerId = ownerId,
            CreatedAt = DateTime.UtcNow.AddDays(-faker.Random.Int(0, 120)),
            Status = published ? AccommodationStatus.Published : AccommodationStatus.Draft,

            Type = type,
            Country = "Ukraine",
            City = city,
            Street = faker.Address.StreetName(),
            Building = faker.Random.Int(1, 150).ToString(),
            PostalCode = faker.Random.Int(10000, 99999).ToString(),
            Title = $"{faker.Random.ArrayElement(Adjectives)} {type} in {city}",
            Description = Truncate(faker.Lorem.Paragraphs(2), 600),

            CheckInFrom = new TimeOnly(faker.Random.ArrayElement(new[] { 14, 15, 16 }), 0),
            CheckOutUntil = new TimeOnly(faker.Random.ArrayElement(new[] { 10, 11, 12 }), 0),
            QuietHoursFrom = faker.Random.Bool() ? new TimeOnly(22, 0) : null,
            PetsAllowed = faker.Random.Bool(0.3f),
            SmokingAllowed = false,
            EventsAllowed = faker.Random.Bool(0.1f),
            AdditionalRules = faker.Random.Bool(0.5f) ? Truncate(faker.Lorem.Sentence(), 1000) : null,

            CheckInMethod = faker.Random.Enum<CheckInMethod>(),
            CheckInInstructions = "Instructions are sent after booking.",
            InstantBook = faker.Random.Bool(),
            MinNights = faker.Random.ArrayElement(new[] { 1, 2, 3 }),
            MaxNights = faker.Random.ArrayElement(new[] { 14, 30, 60 }),
            AdvanceNoticeDays = faker.Random.ArrayElement(new[] { 0, 1, 3 }),
            CancellationPolicy = faker.Random.Enum<CancellationPolicy>(),
            RegistrationNumber = faker.Random.AlphaNumeric(10).ToUpperInvariant(),

            Amenities = faker.Random.ListItems(amenities, faker.Random.Int(3, 7)).ToList(),
            Tags = PickTags(tags),
            RoomTypes = Enumerable.Range(0, faker.Random.Int(1, 2)).Select(_ => CreateRoom(id)).ToList(),
            Photos = published ? CreatePhotos(id) : new List<AccommodationPhoto>()
        };
    }

    private List<Tag> PickTags(List<Tag> tags)
    {
        var highlights = faker.Random.ListItems(
            tags.Where(t => t.Kind == TagKind.Highlight).ToList(), faker.Random.Int(1, MaxHighlights));
        var surroundings = faker.Random.ListItems(
            tags.Where(t => t.Kind == TagKind.Surrounding).ToList(), faker.Random.Int(1, 2));

        return highlights.Concat(surroundings).ToList();
    }

    private RoomType CreateRoom(Guid accommodationId) => new()
    {
        Id = Guid.NewGuid(),
        AccommodationId = accommodationId,
        Name = faker.Random.ArrayElement(RoomNames),
        Quantity = faker.Random.Int(1, 3),
        MaxGuests = faker.Random.Int(1, 6),
        Bedrooms = faker.Random.Int(1, 3),
        Beds = faker.Random.Int(1, 4),
        Bathrooms = faker.Random.Int(1, 2),
        SizeSquareMeters = faker.Random.Int(18, 120),
        PricePerNight = Math.Round(faker.Random.Decimal(35, 260), 0),
        CleaningFee = Math.Round(faker.Random.Decimal(0, 40), 0),
        WeekendPremiumPercent = faker.Random.Bool(0.3f) ? faker.Random.Int(5, 20) : null,
        WeeklyDiscountPercent = faker.Random.Bool(0.4f) ? faker.Random.Int(5, 20) : null
    };

    // Publishing needs at least one photo. These are placeholder images, not Cloudinary uploads.
    private List<AccommodationPhoto> CreatePhotos(Guid accommodationId) =>
        Enumerable.Range(0, faker.Random.Int(2, 5)).Select(i => new AccommodationPhoto
        {
            Id = Guid.NewGuid(),
            AccommodationId = accommodationId,
            Url = $"https://picsum.photos/seed/{Guid.NewGuid():N}/800/600",
            PublicId = string.Empty,
            SortOrder = i,
            CreatedAt = DateTime.UtcNow
        }).ToList();

    private static string Truncate(string text, int max) => text.Length <= max ? text : text[..max];
}
