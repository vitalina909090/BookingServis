using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Common;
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

    public async Task<AuthResponse> ExternalLoginAsync(ExternalUserInfo info, CancellationToken ct)
    {
        // 1. Returning user who already linked this provider
        var user = await users.FindByLoginAsync(info.Provider, info.ProviderKey);

        if (user is null)
        {
            // 2. An account with this email exists but was created with a password.
            // Linking it automatically is unsafe here: the app does not confirm emails,
            // so someone could register the address first and take over the Google login.
            if (await users.FindByEmailAsync(info.Email) is not null)
                throw new BusinessRuleException(
                    "An account with this email already exists. Sign in with your password.");

            // 3. New user: create without a password and link the Google identity
            user = new AppUser
            {
                UserName = info.Email,
                Email = info.Email,
                EmailConfirmed = true, // Google has already verified the address
                FirstName = info.FirstName.Trim(),
                LastName = info.LastName.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            var created = await users.CreateAsync(user);
            if (!created.Succeeded)
                throw new BusinessRuleException("Could not create the account from Google data.");

            // The role comes from the frontend checkbox; it is applied only to new accounts
            var role = info.AsOwner ? Roles.Owner : Roles.Traveler;
            await users.AddToRoleAsync(user, role);
            await users.AddLoginAsync(user, new UserLoginInfo(info.Provider, info.ProviderKey, info.Provider));
        }

        return await BuildAuthAsync(user);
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
