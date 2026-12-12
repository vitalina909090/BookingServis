using System.Security.Claims;

namespace BookingServis.Api.Common;

public static class UserExtensions
{
    public static Guid GetUserId(this ClaimsPrincipal user)
    {
        var value = user.FindFirstValue("sub");

        if (!Guid.TryParse(value, out var id))
            throw new UnauthorizedAccessException("The token does not contain a valid user id");

        return id;
    }
}
