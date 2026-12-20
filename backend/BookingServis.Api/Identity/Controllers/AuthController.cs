using System.Security.Claims;
using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Identity;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Identity;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController(IIdentityService identity, IConfiguration configuration) : ControllerBase
{
    [HttpPost("register")]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request, CancellationToken ct)
    {
        var result = await identity.RegisterAsync(request, ct);

        return result.Status switch
        {
            RegisterStatus.Success => StatusCode(StatusCodes.Status201Created, result.Auth),
            RegisterStatus.EmailTaken => Problem(
                title: "A user with this email already exists",
                statusCode: StatusCodes.Status409Conflict),
            RegisterStatus.Rejected => Problem(
                title: "Registration failed",
                statusCode: StatusCodes.Status400BadRequest),
            _ => Problem(statusCode: StatusCodes.Status500InternalServerError)
        };
    }

    [HttpPost("login")]
    [ProducesResponseType<AuthResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status429TooManyRequests)]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request, CancellationToken ct)
    {
        var result = await identity.LoginAsync(request, ct);

        return result.Status switch
        {
            LoginStatus.Success => Ok(result.Auth),
            LoginStatus.LockedOut => Problem(
                title: "Too many failed attempts. Please try again later",
                statusCode: StatusCodes.Status429TooManyRequests),
            _ => Problem(
                title: "Invalid email or password",
                statusCode: StatusCodes.Status401Unauthorized)
        };
    }

#region externa;
    [HttpGet("external/google")]
    public async Task<IActionResult> GoogleLogin(
        [FromServices] IAuthenticationSchemeProvider schemes,
        [FromQuery] bool asOwner = false)
    {
        if (await schemes.GetSchemeAsync(GoogleDefaults.AuthenticationScheme) is null)
            return Problem(
                title: "Google sign-in is not configured",
                statusCode: StatusCodes.Status503ServiceUnavailable);

        var properties = new AuthenticationProperties
        {
            RedirectUri = Url.Action(nameof(GoogleCallback))
        };
        properties.Items["asOwner"] = asOwner ? "true" : "false";
        return Challenge(properties, GoogleDefaults.AuthenticationScheme);
    }

    // Step 2: after success the browser is sent back to the SPA with the JWT in the URL fragment.
    // The fragment is never sent to the server, so the token stays out of request logs.
    [HttpGet("external/google/callback")]
    public async Task<IActionResult> GoogleCallback(CancellationToken ct)
    {
        var frontend = configuration["Frontend:Url"] ?? "http://localhost:3000";

        var result = await HttpContext.AuthenticateAsync(IdentityConstants.ExternalScheme);
        if (!result.Succeeded || result.Principal is null)
            return Redirect($"{frontend}/login?error=google");

        await HttpContext.SignOutAsync(IdentityConstants.ExternalScheme);

        var principal = result.Principal;
        var providerKey = principal.FindFirstValue(ClaimTypes.NameIdentifier);
        var email = principal.FindFirstValue(ClaimTypes.Email);
        if (string.IsNullOrEmpty(providerKey) || string.IsNullOrEmpty(email))
            return Redirect($"{frontend}/login?error=google");

        var asOwner = result.Properties?.Items.TryGetValue("asOwner", out var flag) == true && flag == "true";

        var info = new ExternalUserInfo(
            Provider: GoogleDefaults.AuthenticationScheme,
            ProviderKey: providerKey,
            Email: email,
            FirstName: principal.FindFirstValue(ClaimTypes.GivenName) ?? string.Empty,
            LastName: principal.FindFirstValue(ClaimTypes.Surname) ?? string.Empty,
            AsOwner: asOwner);

        var auth = await identity.ExternalLoginAsync(info, ct);
        return Redirect($"{frontend}/auth/callback#token={Uri.EscapeDataString(auth.AccessToken)}");
    }
#endregion

    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType<UserDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserDto>> Me(CancellationToken ct)
    {
        var id = User.FindFirstValue("sub");
        var user = id is null ? null : await identity.GetByIdAsync(Guid.Parse(id), ct);
        if (user is null)
            return Unauthorized();

        return Ok(user);
    }
}
