namespace BookingServis.Application.Common;

public static class TextExtensions
{
    public static string? Clean(this string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return null;

        return value.Trim();
    }
}
