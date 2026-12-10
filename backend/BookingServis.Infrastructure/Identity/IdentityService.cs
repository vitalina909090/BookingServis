using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Identity;
using BookingServis.Domain.Common;
using Microsoft.AspNetCore.Identity;

namespace BookingServis.Infrastructure.Identity;

public class IdentityService(
    UserManager<AppUser> users,
    SignInManager<AppUser> signIn,
    ITokenService tokens) : IIdentityService
{
    public async Task<RegisterResult> RegisterAsync(RegisterRequest request, CancellationToken ct)
    {
        var user = new AppUser
        {
            UserName = request.Email,
            Email = request.Email,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            PhoneNumber = string.IsNullOrWhiteSpace(request.PhoneNumber) ? null : request.PhoneNumber.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        var created = await users.CreateAsync(user, request.Password);
        if (!created.Succeeded)
        {
            var codes = created.Errors.Select(e => e.Code).ToHashSet();
            var taken = codes.Contains(nameof(IdentityErrorDescriber.DuplicateEmail)) ||
                        codes.Contains(nameof(IdentityErrorDescriber.DuplicateUserName));
            return new RegisterResult(taken ? RegisterStatus.EmailTaken : RegisterStatus.Rejected, null);
        }

        var role = request.AsOwner ? Roles.Owner : Roles.Traveler;
        var roleResult = await users.AddToRoleAsync(user, role);
        if (!roleResult.Succeeded)
        {
            await users.DeleteAsync(user);
            return new RegisterResult(RegisterStatus.Failed, null);
        }

        return new RegisterResult(RegisterStatus.Success, await BuildAuthAsync(user));
    }

    public async Task<LoginResult> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var user = await users.FindByEmailAsync(request.Email);
        if (user is null)
            return new LoginResult(LoginStatus.InvalidCredentials, null);

        var check = await signIn.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
        if (check.IsLockedOut)
            return new LoginResult(LoginStatus.LockedOut, null);
        if (!check.Succeeded)
            return new LoginResult(LoginStatus.InvalidCredentials, null);

        return new LoginResult(LoginStatus.Success, await BuildAuthAsync(user));
    }

    public async Task<UserDto?> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var user = await users.FindByIdAsync(id.ToString());
        if (user is null)
            return null;

        var roles = await users.GetRolesAsync(user);
        return ToDto(user, roles);
    }

    private async Task<AuthResponse> BuildAuthAsync(AppUser user)
    {
        var roles = await users.GetRolesAsync(user);
        var dto = ToDto(user, roles);
        var (token, expires) = tokens.CreateToken(
            user.Id, user.Email ?? string.Empty, $"{user.FirstName} {user.LastName}".Trim(), roles);
        return new AuthResponse(token, expires, dto);
    }

    private static UserDto ToDto(AppUser user, IList<string> roles) =>
        new(user.Id, user.Email!, user.FirstName, user.LastName, user.PhoneNumber, roles.ToList());
}
