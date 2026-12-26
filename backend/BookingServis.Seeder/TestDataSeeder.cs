using Bogus;
using BookingServis.Domain.Catalog;
using BookingServis.Domain.Common;
using BookingServis.Infrastructure.Identity;
using BookingServis.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace BookingServis.Seeder;

internal sealed class TestDataSeeder(IServiceProvider services)
{
    private const string Password = "Test!Passw0rd1";
    private const int OwnerCount = 2;
    private const int TravelerCount = 2;
    private const int PublishedCount = 24;
    private const int DraftCount = 3;

    private sealed record City(string Name, double Latitude, double Longitude, string[] Surroundings);

    private static readonly City[] Cities =
    [
        new("Lviv", 49.8397, 24.0297, ["city"]),
        new("Kyiv", 50.4501, 30.5234, ["city", "lake"]),
        new("Odesa", 46.4690, 30.7300, ["city", "by-the-sea"]),
        new("Kharkiv", 49.9935, 36.2304, ["city"]),
        new("Dnipro", 48.4647, 35.0462, ["city"]),
        new("Ivano-Frankivsk", 48.9226, 24.7111, ["mountains"]),
        new("Chernivtsi", 48.2921, 25.9358, ["forest"]),
        new("Uzhhorod", 48.6208, 22.2879, ["mountains", "forest"])
    ];

    private static readonly string[] Adjectives = ["Cozy", "Sunny", "Quiet", "Modern", "Bright"];

    private static readonly string[] WishlistNames =
        ["Weekend", "Summer 2027", "Merry Christmas", "Carpathians", "City breaks"];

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
            listings.Add(CreateListing(i, owners[i % owners.Count].Id, amenities, tags));
        }
        db.Accommodations.AddRange(listings);

        var published = listings.Where(l => l.Status == AccommodationStatus.Published).ToList();
        foreach (var traveler in travelers)
        {
            var listCount = faker.Random.Int(1, 3);
            for (var n = 0; n < listCount; n++)
            {
                var list = new WishlistList
                {
                    Id = Guid.NewGuid(),
                    UserId = traveler.Id,
                    Name = faker.PickRandom(WishlistNames),
                    CreatedAt = DateTime.UtcNow
                };

                foreach (var listing in faker.Random.ListItems(published, faker.Random.Int(1, 4)).DistinctBy(l => l.Id))
                {
                    list.Items.Add(new WishlistItem
                    {
                        WishlistListId = list.Id,
                        AccommodationId = listing.Id,
                        CreatedAt = DateTime.UtcNow
                    });
                }

                db.WishlistLists.Add(list);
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

    private Accommodation CreateListing(int index, Guid ownerId, List<Amenity> amenities, List<Tag> tags)
    {
        var id = Guid.NewGuid();
        var types = Enum.GetValues<AccommodationType>();
        var type = types[index % types.Length];
        var city = Cities[index % Cities.Length];
        var published = index < PublishedCount;
        var kind = type == AccommodationType.GuestHouse ? "guest house" : type.ToString().ToLowerInvariant();
        var title = $"{faker.Random.ArrayElement(Adjectives)} {kind} in {city.Name}";

        return new Accommodation
        {
            Id = id,
            OwnerId = ownerId,
            CreatedAt = DateTime.UtcNow.AddDays(-faker.Random.Int(0, 120)),
            Status = published ? AccommodationStatus.Published : AccommodationStatus.Draft,

            Type = type,
            Country = "Ukraine",
            City = city.Name,
            Street = faker.Address.StreetName(),
            Building = faker.Random.Int(1, 150).ToString(),
            PostalCode = faker.Random.Int(10000, 99999).ToString(),
            Latitude = city.Latitude + faker.Random.Double(-0.015, 0.015),
            Longitude = city.Longitude + faker.Random.Double(-0.02, 0.02),
            Title = title,
            Description = $"{title}. Clean, comfortable and close to shops and public transport.",

            CheckInFrom = new TimeOnly(14, 0),
            CheckOutUntil = new TimeOnly(11, 0),
            QuietHoursFrom = new TimeOnly(22, 0),
            PetsAllowed = faker.Random.Bool(0.3f),

            CheckInMethod = faker.Random.Enum<CheckInMethod>(),
            InstantBook = faker.Random.Bool(),
            MinNights = faker.Random.Int(1, 2),
            MaxNights = 30,
            AdvanceNoticeDays = faker.Random.Int(0, 1),
            CancellationPolicy = faker.Random.Enum<CancellationPolicy>(),

            Amenities = faker.Random.ListItems(amenities, faker.Random.Int(3, 7)).ToList(),
            Tags = PickTags(tags, city),
            RoomTypes = CreateRooms(id, type),
            Photos = published ? CreatePhotos(id) : []
        };
    }

    private List<Tag> PickTags(List<Tag> tags, City city)
    {
        var highlights = faker.Random.ListItems(
            tags.Where(t => t.Kind == TagKind.Highlight).ToList(), faker.Random.Int(1, 2));
        var surroundings = tags.Where(t => city.Surroundings.Contains(t.Code));

        return highlights.Concat(surroundings).ToList();
    }

    private List<RoomType> CreateRooms(Guid accommodationId, AccommodationType type) => type switch
    {
        AccommodationType.Apartment => [WholePlace(accommodationId, bedrooms: faker.Random.Int(1, 2))],
        AccommodationType.Cabin => [WholePlace(accommodationId, bedrooms: faker.Random.Int(1, 2))],
        AccommodationType.House => [WholePlace(accommodationId, bedrooms: faker.Random.Int(2, 4))],
        AccommodationType.Villa => [WholePlace(accommodationId, bedrooms: faker.Random.Int(3, 5))],
        AccommodationType.Hostel =>
        [
            Room(accommodationId, "Bed in a shared room", quantity: 6, guests: 1, beds: 1, price: faker.Random.Int(12, 25)),
            Room(accommodationId, "Private double room", quantity: 2, guests: 2, beds: 1, price: faker.Random.Int(30, 50))
        ],
        _ =>
        [
            Room(accommodationId, "Double room", quantity: 3, guests: 2, beds: 1, price: faker.Random.Int(45, 90)),
            Room(accommodationId, "Family room", quantity: 2, guests: 4, beds: 3, price: faker.Random.Int(95, 160))
        ]
    };

    private RoomType WholePlace(Guid accommodationId, int bedrooms)
    {
        var room = Room(accommodationId, "Whole place", quantity: 1, guests: bedrooms * 2, beds: bedrooms,
            price: bedrooms * faker.Random.Int(30, 60));
        room.Bedrooms = bedrooms;
        room.SizeSquareMeters = bedrooms * faker.Random.Int(25, 40);
        return room;
    }

    private RoomType Room(Guid accommodationId, string name, int quantity, int guests, int beds, int price) => new()
    {
        Id = Guid.NewGuid(),
        AccommodationId = accommodationId,
        Name = name,
        Quantity = quantity,
        MaxGuests = guests,
        Bedrooms = 1,
        Beds = beds,
        Bathrooms = 1,
        SizeSquareMeters = faker.Random.Int(16, 35),
        PricePerNight = price,
        CleaningFee = faker.Random.Int(0, 30),
        WeekendPremiumPercent = faker.Random.Bool(0.3f) ? faker.Random.Int(5, 20) : null,
        WeeklyDiscountPercent = faker.Random.Bool(0.4f) ? faker.Random.Int(5, 20) : null
    };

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
}
