using System.ComponentModel.DataAnnotations;

namespace BookingServis.Domain.Catalog;

public class Amenity
{
    public Guid Id { get; set; }

    [MaxLength(50)]
    public string Code { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public AmenityGroup Group { get; set; }

    public bool IsActive { get; set; } = true;

    public int SortOrder { get; set; }
}