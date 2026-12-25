using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Catalog;
using BookingServis.Application.Common;
using BookingServis.Application.Search.Dtos;
using BookingServis.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Favorites;

public class FavoriteService(IAppDbContext db) : IFavoriteService
{
    // Only published accommodations are shown, so a saved listing that is later
    // unpublished disappears from the wishlist without being deleted.
    public async Task<List<SearchItemDto>> GetAsync(Guid userId, CancellationToken ct)
    {
        var favorites = await db.Favorites
            .Where(f => f.UserId == userId && f.Accommodation.Status == AccommodationStatus.Published)
            .OrderByDescending(f => f.CreatedAt)
            .Include(f => f.Accommodation).ThenInclude(a => a.RoomTypes)
            .Include(f => f.Accommodation).ThenInclude(a => a.Photos)
            .AsSplitQuery()
            .ToListAsync(ct);

        return favorites.Select(f => ToItem(f.Accommodation)).ToList();
    }

    public async Task AddAsync(Guid userId, Guid accommodationId, CancellationToken ct)
    {
        var isPublished = await db.Accommodations.AnyAsync(
            a => a.Id == accommodationId && a.Status == AccommodationStatus.Published, ct);
        if (!isPublished)
            throw new NotFoundException();

        // PUT is idempotent: saving twice is not an error
        var alreadySaved = await db.Favorites.AnyAsync(
            f => f.UserId == userId && f.AccommodationId == accommodationId, ct);
        if (alreadySaved)
            return;

        db.Favorites.Add(new Favorite
        {
            UserId = userId,
            AccommodationId = accommodationId,
            CreatedAt = DateTime.UtcNow
        });
        await db.SaveChangesAsync(ct);
    }

    public async Task RemoveAsync(Guid userId, Guid accommodationId, CancellationToken ct)
    {
        var favorite = await db.Favorites.FirstOrDefaultAsync(
            f => f.UserId == userId && f.AccommodationId == accommodationId, ct);
        if (favorite is null)
            return;

        db.Favorites.Remove(favorite);
        await db.SaveChangesAsync(ct);
    }

    // Same shape as a search result, so the wishlist can reuse StayCard.
    // Ratings are not implemented yet, so they stay empty, as in search.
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
