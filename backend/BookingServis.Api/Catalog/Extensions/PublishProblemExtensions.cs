using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Catalog;

public static class PublishProblemExtensions
{
    public static ValidationProblemDetails ToProblem(this List<string> missing) =>
        new(new Dictionary<string, string[]> { ["missing"] = [.. missing] })
        {
            Title = "The listing is not complete"
        };
}
