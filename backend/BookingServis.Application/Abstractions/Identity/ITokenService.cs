namespace BookingServis.Application.Abstractions.Identity;

public interface ITokenService
{
    (string Token, DateTime ExpiresAtUtc) CreateToken(
        Guid userId, string email, string name, IEnumerable<string> roles);
}
