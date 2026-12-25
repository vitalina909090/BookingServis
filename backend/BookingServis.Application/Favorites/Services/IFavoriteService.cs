using BookingServis.Application.Search;

namespace BookingServis.Application.Favorites;

public interface IFavoriteService
{
    Task<List<ListingDto>> GetAsync(Guid userId, CancellationToken ct);
    Task AddAsync(Guid userId, Guid accommodationId, CancellationToken ct);
    Task RemoveAsync(Guid userId, Guid accommodationId, CancellationToken ct);
}
