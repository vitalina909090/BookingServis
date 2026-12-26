using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Catalog;
using BookingServis.Application.Common;
using BookingServis.Application.Search.Dtos;
using BookingServis.Application.Wishlists.Dtos;
using BookingServis.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Wishlists.Services;

public class WishlistService(IAppDbContext db) : IWishlistService
{
    private const int MaxNameLength = 60;
    private const int CoverPhotoCount = 4;

    // Only published accommodations are shown. A stay that is unpublished later
    // disappears from the lists without being deleted from them.
    public async Task<List<WishlistSummaryDto>> GetListsAsync(Guid userId, CancellationToken ct)
    {
        var lists = await db.WishlistLists
            .Where(l => l.UserId == userId)
            .OrderBy(l => l.CreatedAt)
            .Include(l => l.Items).ThenInclude(i => i.Accommodation).ThenInclude(a => a.RoomTypes)
            .Include(l => l.Items).ThenInclude(i => i.Accommodation).ThenInclude(a => a.Photos)
            .AsSplitQuery()
            .ToListAsync(ct);

        return lists.Select(Summarize).ToList();
    }

    public async Task<WishlistDetailDto> GetAsync(Guid userId, Guid listId, CancellationToken ct)
    {
        var list = await db.WishlistLists
            .Where(l => l.Id == listId && l.UserId == userId)
            .Include(l => l.Items).ThenInclude(i => i.Accommodation).ThenInclude(a => a.RoomTypes)
            .Include(l => l.Items).ThenInclude(i => i.Accommodation).ThenInclude(a => a.Photos)
            .AsSplitQuery()
            .FirstOrDefaultAsync(ct) ?? throw new NotFoundException();

        var stays = list.Items
            .Where(i => i.Accommodation.Status == AccommodationStatus.Published)
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => ToItem(i.Accommodation))
            .ToList();

        return new WishlistDetailDto(list.Id, list.Name, stays);
    }

    public async Task<WishlistSummaryDto> CreateAsync(Guid userId, string name, CancellationToken ct)
    {
        var trimmed = (name ?? string.Empty).Trim();
        if (trimmed.Length == 0 || trimmed.Length > MaxNameLength)
            throw new BusinessRuleException($"A wishlist name must be 1 to {MaxNameLength} characters.");

        var list = new WishlistList
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Name = trimmed,
            CreatedAt = DateTime.UtcNow
        };
        db.WishlistLists.Add(list);
        await db.SaveChangesAsync(ct);

        return Summarize(list);
    }

    public async Task DeleteAsync(Guid userId, Guid listId, CancellationToken ct)
    {
        var list = await db.WishlistLists
            .FirstOrDefaultAsync(l => l.Id == listId && l.UserId == userId, ct)
            ?? throw new NotFoundException();

        // The stays in the list are removed by the database (ON DELETE CASCADE)
        db.WishlistLists.Remove(list);
        await db.SaveChangesAsync(ct);
    }

    public async Task AddStayAsync(Guid userId, Guid listId, Guid accommodationId, CancellationToken ct)
    {
        if (!await db.WishlistLists.AnyAsync(l => l.Id == listId && l.UserId == userId, ct))
            throw new NotFoundException();

        var isPublished = await db.Accommodations.AnyAsync(
            a => a.Id == accommodationId && a.Status == AccommodationStatus.Published, ct);
        if (!isPublished)
            throw new NotFoundException();

        // PUT is idempotent: adding a stay that is already in the list is not an error
        var alreadyIn = await db.WishlistItems.AnyAsync(
            i => i.WishlistListId == listId && i.AccommodationId == accommodationId, ct);
        if (alreadyIn)
            return;

        db.WishlistItems.Add(new WishlistItem
        {
            WishlistListId = listId,
            AccommodationId = accommodationId,
            CreatedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync(ct);
    }

    public async Task RemoveStayAsync(Guid userId, Guid listId, Guid accommodationId, CancellationToken ct)
    {
        if (!await db.WishlistLists.AnyAsync(l => l.Id == listId && l.UserId == userId, ct))
            throw new NotFoundException();

        var item = await db.WishlistItems.FirstOrDefaultAsync(
            i => i.WishlistListId == listId && i.AccommodationId == accommodationId, ct);
        if (item is null)
            return;

        db.WishlistItems.Remove(item);
        await db.SaveChangesAsync(ct);
    }

    // Every stay the traveler has saved in any list, used to fill hearts on cards.
    public Task<List<Guid>> GetSavedStayIdsAsync(Guid userId, CancellationToken ct) =>
        db.WishlistItems
            .Where(i => i.WishlistList.UserId == userId)
            .Select(i => i.AccommodationId)
            .Distinct()
            .ToListAsync(ct);

    public Task<List<WishlistMembershipDto>> GetMembershipAsync(Guid userId, Guid accommodationId, CancellationToken ct) =>
        db.WishlistLists
            .Where(l => l.UserId == userId)
            .OrderBy(l => l.CreatedAt)
            .Select(l => new WishlistMembershipDto(
                l.Id,
                l.Name,
                l.Items.Any(i => i.AccommodationId == accommodationId)))
            .ToListAsync(ct);

    private static WishlistSummaryDto Summarize(WishlistList list)
    {
        var stays = list.Items
            .Where(i => i.Accommodation.Status == AccommodationStatus.Published)
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => i.Accommodation)
            .ToList();

        var prices = stays
            .SelectMany(a => a.RoomTypes.Where(r => r.PricePerNight != null).Select(r => r.PricePerNight!.Value))
            .ToList();

        var photos = stays
            .Select(a => a.Photos.OrderBy(p => p.SortOrder).FirstOrDefault())
            .OfType<AccommodationPhoto>()
            .Take(CoverPhotoCount)
            .Select(p => new PhotoDto(p.Id, p.Url, p.SortOrder))
            .ToList();

        return new WishlistSummaryDto(
            list.Id,
            list.Name,
            stays.Count,
            prices.Count > 0 ? prices.Min() : null,
            photos);
    }

    private static SearchItemDto ToItem(Accommodation a)
    {
        var prices = a.RoomTypes
            .Where(r => r.PricePerNight != null)
            .Select(r => r.PricePerNight!.Value)
            .ToList();

        return new SearchItemDto(
            a.Id,
            a.Type,
            a.Title,
            a.City,
            a.Country,
            prices.Count > 0 ? prices.Min() : 0,
            a.InstantBook == true,
            a.Photos
                .OrderBy(p => p.SortOrder)
                .Take(5)
                .Select(p => new PhotoDto(p.Id, p.Url, p.SortOrder))
                .ToList(),
            null,
            0);
    }
}
