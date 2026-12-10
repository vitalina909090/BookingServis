using BookingServis.Application.Catalog;
using BookingServis.Domain.Catalog;

namespace BookingServis.Application.Catalog;

public interface IRoomTypeService
{
    Task<List<RoomTypeDto>> GetAllAsync(Guid accommodationId, Guid ownerId, CancellationToken ct);
    Task<RoomTypeDto?> GetByIdAsync(Guid accommodationId, Guid ownerId, Guid id, CancellationToken ct);
    Task<RoomTypeDto> CreateAsync(Guid accommodationId, Guid ownerId, RoomTypeRequest request, CancellationToken ct);
    Task<RoomTypeDto?> UpdateAsync(Guid accommodationId, Guid ownerId, Guid id, RoomTypeRequest request, CancellationToken ct);
    Task<bool> DeleteAsync(Guid accommodationId, Guid ownerId, Guid id, CancellationToken ct);
}