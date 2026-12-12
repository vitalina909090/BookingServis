using BookingServis.Application.Abstractions.Storage;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.Extensions.Options;

namespace BookingServis.Infrastructure.Storage;

public class CloudinaryPhotoStorage(IOptions<CloudinaryOptions> options) : IPhotoStorage
{
    private Cloudinary? client;

    private Cloudinary Client => client ??= CreateClient();

    public async Task<StoredPhoto> UploadAsync(Stream content, string fileName, string folder, CancellationToken ct)
    {
        var result = await Client.UploadAsync(new ImageUploadParams
        {
            File = new FileDescription(fileName, content),
            Folder = folder,
            UniqueFilename = true,
            Overwrite = false
        }, ct);

        if (result.Error is not null || result.SecureUrl is null)
            throw new InvalidOperationException($"Photo upload failed: {result.Error?.Message}");

        return new StoredPhoto(result.SecureUrl.ToString(), result.PublicId);
    }

    public async Task DeleteAsync(string publicId, CancellationToken ct)
    {
        var result = await Client.DestroyAsync(new DeletionParams(publicId));

        if (result.Error is not null)
            throw new InvalidOperationException($"Photo delete failed: {result.Error.Message}");
    }

    private Cloudinary CreateClient()
    {
        var o = options.Value;

        if (string.IsNullOrWhiteSpace(o.CloudName)
            || string.IsNullOrWhiteSpace(o.ApiKey)
            || string.IsNullOrWhiteSpace(o.ApiSecret))
            throw new InvalidOperationException(
                "Cloudinary is not configured. Set Cloudinary:CloudName, Cloudinary:ApiKey and Cloudinary:ApiSecret.");

        return new Cloudinary(new Account(o.CloudName, o.ApiKey, o.ApiSecret)) { Api = { Secure = true } };
    }
}
