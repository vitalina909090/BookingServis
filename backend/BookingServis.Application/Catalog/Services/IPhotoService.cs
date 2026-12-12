namespace BookingServis.Application.Catalog;

public interface IPhotoService
{
    Task<PhotoDto> UploadAsync(
        Guid ownerId, Guid accommodationId, string fileName, string contentType,
        long length, Stream content, CancellationToken ct);

    Task DeleteAsync(Guid ownerId, Guid accommodationId, Guid photoId, CancellationToken ct);

    Task ReorderAsync(Guid ownerId, Guid accommodationId, List<Guid> photoIds, CancellationToken ct);
}
