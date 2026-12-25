using BookingServis.Application.Identity;

namespace BookingServis.Application.Abstractions.Identity;

public enum RegisterStatus
{
    Success,
    EmailTaken,
    Rejected,
    Failed
}

public enum LoginStatus
{
    Success,
    InvalidCredentials,
    LockedOut
}

public record RegisterResult(RegisterStatus Status, AuthResponse? Auth);
public record LoginResult(LoginStatus Status, AuthResponse? Auth);

public interface IIdentityService
{
    Task<RegisterResult> RegisterAsync(RegisterRequest request, CancellationToken ct);
    Task<LoginResult> LoginAsync(LoginRequest request, CancellationToken ct);
    Task<UserDto?> GetByIdAsync(Guid id, CancellationToken ct);
    Task<AuthResponse> ExternalLoginAsync(ExternalUserInfo info, CancellationToken ct);
}
