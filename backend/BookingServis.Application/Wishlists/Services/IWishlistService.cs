using BookingServis.Application.Wishlists.Dtos;

namespace BookingServis.Application.Wishlists.Services;

public interface IWishlistService
{
    Task<List<WishlistSummaryDto>> GetListsAsync(Guid userId, CancellationToken ct);
    Task<WishlistDetailDto> GetAsync(Guid userId, Guid listId, CancellationToken ct);
    Task<WishlistSummaryDto> CreateAsync(Guid userId, string name, CancellationToken ct);
    Task DeleteAsync(Guid userId, Guid listId, CancellationToken ct);
    Task AddStayAsync(Guid userId, Guid listId, Guid accommodationId, CancellationToken ct);
    Task RemoveStayAsync(Guid userId, Guid listId, Guid accommodationId, CancellationToken ct);
    Task<List<Guid>> GetSavedStayIdsAsync(Guid userId, CancellationToken ct);
    Task<List<WishlistMembershipDto>> GetMembershipAsync(Guid userId, Guid accommodationId, CancellationToken ct);
}
