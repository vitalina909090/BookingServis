using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using BookingServis.Api.Common;
using BookingServis.Application.Abstractions.Identity;
using BookingServis.Infrastructure;
using BookingServis.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// API
static void ConfigureJson(JsonSerializerOptions o)
{
    o.NumberHandling = JsonNumberHandling.Strict;
    o.Converters.Add(new JsonStringEnumConverter());
}

builder.Services.AddControllers()
    .AddJsonOptions(o => ConfigureJson(o.JsonSerializerOptions));
builder.Services.ConfigureHttpJsonOptions(o => ConfigureJson(o.SerializerOptions));
builder.Services.AddOpenApi();

builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddProblemDetails();

// Infrastructure
builder.Services.AddInfrastructure(builder.Configuration);

// JWT: options and token validation
var jwt = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
    ?? throw new InvalidOperationException("Missing 'Jwt' configuration section.");

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwt.Issuer,
            ValidateAudience = true,
            ValidAudience = jwt.Audience,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt.Key)),
            NameClaimType = "name",
            RoleClaimType = "role"
        };
    });

// Google sign-in. The external cookie carries the Google identity only during the
// redirect round-trip; the API then issues its own JWT (see AuthController).
var googleSection = builder.Configuration.GetSection("Authentication:Google");
var externalAuth = builder.Services
    .AddAuthentication()
    .AddCookie(IdentityConstants.ExternalScheme);

if (!string.IsNullOrWhiteSpace(googleSection["ClientId"]))
{
    externalAuth.AddGoogle(GoogleDefaults.AuthenticationScheme, options =>
    {
        // Trim: a stray space or newline from copy-paste makes Google reject the client
        options.ClientId = googleSection["ClientId"]!.Trim();
        options.ClientSecret = (googleSection["ClientSecret"] ?? string.Empty).Trim();
        options.SignInScheme = IdentityConstants.ExternalScheme;
    });
}

builder.Services.AddAuthorization();

var app = builder.Build();

// Development only: bring the schema up to date before seeding.
// Production migrations should be applied as an explicit deployment step.
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
}

// Roles, amenities, tags
await app.Services.SeedAsync();

app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
