namespace BookingServis.Application.Abstractions.Storage;

public record StoredPhoto(string Url, string PublicId);

public interface IPhotoStorage
{
    Task<StoredPhoto> UploadAsync(Stream content, string fileName, string folder, CancellationToken ct);
    Task DeleteAsync(string publicId, CancellationToken ct);
}
