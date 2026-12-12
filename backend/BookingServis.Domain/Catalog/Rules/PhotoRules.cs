namespace BookingServis.Domain.Catalog;

public static class PhotoRules
{
    public const int MinToPublish = 1;
    public const int MaxPerListing = 20;
    public const long MaxFileBytes = 10 * 1024 * 1024;

    public static string MinLabel => MinToPublish == 1 ? "1 photo" : $"{MinToPublish} photos";

    public static readonly string[] AllowedContentTypes = new[] { "image/jpeg", "image/png", "image/webp" };
}
