using System.Security.Claims;
using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Identity;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Identity;

[ApiController]
[Route("api/auth")]
[Produces("application/json")]
public class AuthController(IIdentityService identity) : ControllerBase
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
