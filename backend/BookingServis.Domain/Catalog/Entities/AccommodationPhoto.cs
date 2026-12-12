using System.ComponentModel.DataAnnotations;

namespace BookingServis.Domain.Catalog;

public class AccommodationPhoto
{
    public Guid Id { get; set; }

    public Guid AccommodationId { get; set; }
    public Accommodation Accommodation { get; set; } = null!;

    [MaxLength(500)] public string Url { get; set; } = string.Empty;
    [MaxLength(200)] public string PublicId { get; set; } = string.Empty;

    public int SortOrder { get; set; }
    public DateTime CreatedAt { get; set; }
}
