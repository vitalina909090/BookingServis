namespace BookingServis.Application.Catalog;

public interface IAccommodationService
{
    Task<AccommodationDto> CreateAsync(Guid ownerId, AccommodationRequest request, CancellationToken ct);
    Task<AccommodationDto?> UpdateAsync(Guid ownerId, Guid id, AccommodationRequest request, CancellationToken ct);
    Task<bool> DeleteAsync(Guid ownerId, Guid id, CancellationToken ct);
    Task<List<AccommodationDto>> GetMineAsync(Guid ownerId, CancellationToken ct);
    Task<AccommodationDto?> GetByIdAsync(Guid ownerId, Guid id, CancellationToken ct);
    Task PublishAsync(Guid ownerId, Guid id, CancellationToken ct);
}
