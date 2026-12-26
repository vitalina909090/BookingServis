using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Abstractions.Storage;
using BookingServis.Application.Common;
using BookingServis.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Catalog;

public class AccommodationService(IAppDbContext db, IPhotoStorage storage) : IAccommodationService
{
    private const int MaxHighlights = 2;

    public async Task<AccommodationDto> CreateAsync(Guid ownerId, AccommodationRequest request, CancellationToken ct)
    {
        var item = new Accommodation
        {
            Id = Guid.NewGuid(),
            OwnerId = ownerId,
            CreatedAt = DateTime.UtcNow
        };

        await FillAsync(item, request, ct);

        db.Accommodations.Add(item);
        await db.SaveChangesAsync(ct);

        return item.ToDto();
    }

    public async Task<AccommodationDto?> UpdateAsync(Guid ownerId, Guid id, AccommodationRequest request, CancellationToken ct)
    {
        var item = await FindMineAsync(ownerId, id, ct);
        if (item is null)
            return null;

        await FillAsync(item, request, ct);

        if (item.Status == AccommodationStatus.Published)
        {
            var missing = PublishRules.FindMissing(item, item.RoomTypes);
            if (missing.Count > 0)
                throw new PublishValidationException(missing);
        }

        await db.SaveChangesAsync(ct);

        return item.ToDto();
    }

    public async Task<bool> DeleteAsync(Guid ownerId, Guid id, CancellationToken ct)
    {
        var item = await FindMineAsync(ownerId, id, ct);
        if (item is null)
            return false;

        if (item.Status != AccommodationStatus.Draft)
            throw new BusinessRuleException("Only draft listings can be deleted");

        var publicIds = item.Photos.Select(p => p.PublicId).ToList();

        db.Accommodations.Remove(item);
        await db.SaveChangesAsync(ct);

        foreach (var publicId in publicIds)
            await storage.DeleteAsync(publicId, ct);

        return true;
    }

    public async Task<List<AccommodationDto>> GetMineAsync(Guid ownerId, CancellationToken ct)
    {
        var items = await db.Accommodations
            .AsNoTracking()
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Include(a => a.Photos)
            .AsSplitQuery()
            .Where(a => a.OwnerId == ownerId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync(ct);

        return items.Select(a => a.ToDto()).ToList();
    }

    public async Task<AccommodationDto?> GetByIdAsync(Guid ownerId, Guid id, CancellationToken ct)
    {
        var item = await FindMineAsync(ownerId, id, ct);
        if (item is null)
            return null;

        return item.ToDto();
    }

    public async Task PublishAsync(Guid ownerId, Guid id, CancellationToken ct)
    {
        var item = await db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.RoomTypes)
            .Include(a => a.Photos)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id && a.OwnerId == ownerId, ct);

        if (item is null)
            throw new NotFoundException();

        var missing = PublishRules.FindMissing(item, item.RoomTypes);
        if (missing.Count > 0)
            throw new PublishValidationException(missing);

        item.Status = AccommodationStatus.Published;
        await db.SaveChangesAsync(ct);
    }

    private async Task FillAsync(Accommodation item, AccommodationRequest request, CancellationToken ct)
    {
        if (request.MinNights > request.MaxNights)
            throw new BusinessRuleException("Minimum nights cannot be greater than maximum nights");

        if (request.Latitude.HasValue != request.Longitude.HasValue)
            throw new BusinessRuleException("Provide both latitude and longitude");

        var amenities = await FindAmenitiesAsync(request.AmenityIds, ct);
        var tags = await FindTagsAsync(request.TagIds, ct);

        var highlights = tags.Count(t => t.Kind == TagKind.Highlight);
        if (highlights > MaxHighlights)
            throw new BusinessRuleException("You can choose up to 2 highlights");

        item.CopyFrom(request);
        item.Amenities = amenities;
        item.Tags = tags;
    }

    private async Task<List<Amenity>> FindAmenitiesAsync(List<Guid>? ids, CancellationToken ct)
    {
        if (ids is null || ids.Count == 0)
            return new List<Amenity>();

        var wanted = ids.Distinct().ToList();

        var found = await db.Amenities
            .Where(a => a.IsActive && wanted.Contains(a.Id))
            .ToListAsync(ct);

        if (found.Count != wanted.Count)
            throw new BusinessRuleException("Some selected amenities do not exist");

        return found;
    }

    private async Task<List<Tag>> FindTagsAsync(List<Guid>? ids, CancellationToken ct)
    {
        if (ids is null || ids.Count == 0)
            return new List<Tag>();

        var wanted = ids.Distinct().ToList();

        var found = await db.Tags
            .Where(t => t.IsActive && wanted.Contains(t.Id))
            .ToListAsync(ct);

        if (found.Count != wanted.Count)
            throw new BusinessRuleException("Some selected tags do not exist");

        return found;
    }

    private Task<Accommodation?> FindMineAsync(Guid ownerId, Guid id, CancellationToken ct)
    {
        return db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Include(a => a.RoomTypes)
            .Include(a => a.Photos)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id && a.OwnerId == ownerId, ct);
    }
}
