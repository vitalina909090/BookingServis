using System.ComponentModel.DataAnnotations;

namespace BookingServis.Domain.Catalog;

public class Tag
{
    public Guid Id { get; set; }

    [MaxLength(50)]
    public string Code { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    public TagKind Kind { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}