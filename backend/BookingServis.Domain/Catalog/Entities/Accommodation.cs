using System.ComponentModel.DataAnnotations;

namespace BookingServis.Domain.Catalog;

public class Accommodation
{
    public Guid Id { get; set; }

    public Guid OwnerId { get; set; }

    public AccommodationStatus Status { get; set; } = AccommodationStatus.Draft;
    public DateTime CreatedAt { get; set; }

    public AccommodationType? Type { get; set; }

    [MaxLength(100)] public string? Country { get; set; }
    [MaxLength(100)] public string? City { get; set; }
    [MaxLength(200)] public string? Street { get; set; }
    [MaxLength(100)] public string? Building { get; set; }
    [MaxLength(20)] public string? PostalCode { get; set; }

    public double? Latitude { get; set; }
    public double? Longitude { get; set; }

    [MaxLength(50)] public string? Title { get; set; }
    [MaxLength(600)] public string? Description { get; set; }

    public TimeOnly? CheckInFrom { get; set; }
    public TimeOnly? CheckOutUntil { get; set; }
    public TimeOnly? QuietHoursFrom { get; set; }
    public bool PetsAllowed { get; set; }
    public bool SmokingAllowed { get; set; }
    public bool EventsAllowed { get; set; }
    [MaxLength(1000)] public string? AdditionalRules { get; set; }
    public CheckInMethod? CheckInMethod { get; set; }
    [MaxLength(1000)] public string? CheckInInstructions { get; set; }

    public bool? InstantBook { get; set; }
    public int? MinNights { get; set; }
    public int? MaxNights { get; set; }
    public int? AdvanceNoticeDays { get; set; }
    public CancellationPolicy? CancellationPolicy { get; set; }

    [MaxLength(100)] public string? RegistrationNumber { get; set; }
    public List<Amenity> Amenities { get; set; } = new List<Amenity>();
    public List<Tag> Tags { get; set; } = new List<Tag>();
    public List<RoomType> RoomTypes { get; set; } = new List<RoomType>();
    public List<AccommodationPhoto> Photos { get; set; } = new List<AccommodationPhoto>();
}
