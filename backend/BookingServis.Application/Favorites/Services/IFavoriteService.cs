using BookingServis.Application.Search.Dtos;

namespace BookingServis.Application.Favorites;

public interface IFavoriteService
{
    Task<List<SearchItemDto>> GetAsync(Guid userId, CancellationToken ct);
    Task AddAsync(Guid userId, Guid accommodationId, CancellationToken ct);
    Task RemoveAsync(Guid userId, Guid accommodationId, CancellationToken ct);
}
