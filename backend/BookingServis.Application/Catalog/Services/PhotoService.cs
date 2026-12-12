using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Abstractions.Storage;
using BookingServis.Application.Common;
using BookingServis.Domain.Catalog;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Catalog;

public class PhotoService(IAppDbContext db, IPhotoStorage storage) : IPhotoService
{
    public async Task<PhotoDto> UploadAsync(
        Guid ownerId, Guid accommodationId, string fileName, string contentType,
        long length, Stream content, CancellationToken ct)
    {
        if (!PhotoRules.AllowedContentTypes.Contains(contentType))
            throw new BusinessRuleException("Only JPG, PNG and WebP images are allowed");

        if (length <= 0 || length > PhotoRules.MaxFileBytes)
            throw new BusinessRuleException("A photo must be up to 10 MB");

        var accommodation = await FindAsync(ownerId, accommodationId, ct);

        if (accommodation.Photos.Count >= PhotoRules.MaxPerListing)
            throw new BusinessRuleException($"You can upload up to {PhotoRules.MaxPerListing} photos");

        var stored = await storage.UploadAsync(content, fileName, $"bookingservis/{accommodationId}", ct);

        var photo = new AccommodationPhoto
        {
            Id = Guid.NewGuid(),
            AccommodationId = accommodationId,
            Url = stored.Url,
            PublicId = stored.PublicId,
            CreatedAt = DateTime.UtcNow,
            SortOrder = accommodation.Photos.Count == 0 ? 0 : accommodation.Photos.Max(p => p.SortOrder) + 1
        };

        db.AccommodationPhotos.Add(photo);

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch
        {
            await storage.DeleteAsync(stored.PublicId, CancellationToken.None);
            throw;
        }

        return photo.ToDto();
    }

    public async Task DeleteAsync(Guid ownerId, Guid accommodationId, Guid photoId, CancellationToken ct)
    {
        var accommodation = await FindAsync(ownerId, accommodationId, ct);
        var photo = accommodation.Photos.FirstOrDefault(p => p.Id == photoId);
        if (photo is null)
            throw new NotFoundException();

        if (accommodation.Status == AccommodationStatus.Published
            && accommodation.Photos.Count - 1 < PhotoRules.MinToPublish)
            throw new BusinessRuleException(
                $"A published listing needs at least {PhotoRules.MinLabel}");

        db.AccommodationPhotos.Remove(photo);

        var order = 0;
        foreach (var rest in accommodation.Photos.Where(p => p.Id != photoId).OrderBy(p => p.SortOrder))
            rest.SortOrder = order++;

        await db.SaveChangesAsync(ct);
        await storage.DeleteAsync(photo.PublicId, ct);
    }

    public async Task ReorderAsync(Guid ownerId, Guid accommodationId, List<Guid> photoIds, CancellationToken ct)
    {
        var accommodation = await FindAsync(ownerId, accommodationId, ct);
        var current = accommodation.Photos.Select(p => p.Id).ToHashSet();

        if (photoIds.Count != current.Count || !current.SetEquals(photoIds))
            throw new BusinessRuleException("The photo list does not match the photos of this listing");

        for (var i = 0; i < photoIds.Count; i++)
            accommodation.Photos.First(p => p.Id == photoIds[i]).SortOrder = i;

        await db.SaveChangesAsync(ct);
    }

    private async Task<Accommodation> FindAsync(Guid ownerId, Guid accommodationId, CancellationToken ct)
    {
        var accommodation = await db.Accommodations
            .Include(a => a.Photos)
            .FirstOrDefaultAsync(a => a.Id == accommodationId && a.OwnerId == ownerId, ct);

        if (accommodation is null)
            throw new NotFoundException();

        return accommodation;
    }
}
