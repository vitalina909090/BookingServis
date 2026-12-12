using System.ComponentModel.DataAnnotations;

namespace BookingServis.Application.Catalog;

public record PhotoDto(Guid Id, string Url, int SortOrder);

public record ReorderPhotosRequest([Required] List<Guid> PhotoIds);
