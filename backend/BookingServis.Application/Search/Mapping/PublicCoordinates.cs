namespace BookingServis.Application.Search;

public static class PublicCoordinates
{
    public static double? Round(double? value) =>
        value is { } v ? Math.Round(v, 3) : null;
}
