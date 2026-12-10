using System.Security.Claims;
using BookingServis.Api.Accommodations;
using BookingServis.Api.Data;
using BookingServis.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Controllers;

[ApiController]
[Route("api/accommodations")]
[Produces("application/json")]
[Authorize(Roles = Roles.Owner)]
public class AccommodationsController(AppDbContext db) : ControllerBase
{
    private const int MaxHighlights = 2;

    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue("sub")!);

    [HttpGet]
    [ProducesResponseType<List<AccommodationDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<AccommodationDto>>> GetMine()
    {
        var items = await db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Where(a => a.OwnerId == CurrentUserId)
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Ok(items.Select(ToDto).ToList());
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<AccommodationDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AccommodationDto>> GetById(Guid id)
    {
        var item = await FindMineAsync(id);
        return item is null ? NotFound() : Ok(ToDto(item));
    }

    [HttpPost]
    [ProducesResponseType<AccommodationDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AccommodationDto>> Create(AccommodationRequest request)
    {
        if (!NightsAreValid(request))
            return NightsError();

        var amenities = await LoadAmenitiesAsync(request.AmenityIds);
        if (amenities is null)
            return AmenitiesError();

        var tags = await LoadTagsAsync(request.TagIds);
        if (tags is null)
            return TagsError();
        if (!HighlightsWithinLimit(tags))
            return HighlightsError();

        var item = new Accommodation { Id = Guid.NewGuid(), OwnerId = CurrentUserId };
        Apply(item, request);
        item.Amenities = amenities;
        item.Tags = tags;

        db.Accommodations.Add(item);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = item.Id }, ToDto(item));
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType<AccommodationDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AccommodationDto>> Update(Guid id, AccommodationRequest request)
    {
        var item = await FindMineAsync(id);
        if (item is null)
            return NotFound();

        if (!NightsAreValid(request))
            return NightsError();

        var amenities = await LoadAmenitiesAsync(request.AmenityIds);
        if (amenities is null)
            return AmenitiesError();

        var tags = await LoadTagsAsync(request.TagIds);
        if (tags is null)
            return TagsError();
        if (!HighlightsWithinLimit(tags))
            return HighlightsError();

        Apply(item, request);
        item.Amenities = amenities;
        item.Tags = tags;

        if (item.Status == AccommodationStatus.Published)
        {
            var missing = PublishRules.FindMissing(item, item.RoomTypes);
            if (missing.Count > 0)
                return ValidationProblem(PublishRules.ToProblem(missing));
        }

        await db.SaveChangesAsync();

        return Ok(ToDto(item));
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id)
    {
        var item = await FindMineAsync(id);
        if (item is null)
            return NotFound();

        db.Accommodations.Remove(item);
        await db.SaveChangesAsync();

        return NoContent();
    }
    private static bool CanDelete(AccommodationStatus status) =>
        status is AccommodationStatus.Draft;

    private Task<Accommodation?> FindMineAsync(Guid id) =>
        db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id && a.OwnerId == CurrentUserId);

    private static bool NightsAreValid(AccommodationRequest r) =>
        r.MinNights is null || r.MaxNights is null || r.MinNights <= r.MaxNights;

    private ObjectResult NightsError() =>
        Problem(
            title: "Мінімум ночей не може бути більшим за максимум",
            statusCode: StatusCodes.Status400BadRequest);

    private async Task<List<Amenity>?> LoadAmenitiesAsync(List<Guid>? ids)
    {
        var distinct = ids?.Distinct().ToList() ?? [];
        if (distinct.Count == 0)
            return [];

        var found = await db.Amenities
            .Where(a => a.IsActive && distinct.Contains(a.Id))
            .ToListAsync();

        return found.Count == distinct.Count ? found : null;
    }

    private ObjectResult AmenitiesError() =>
        Problem(
            title: "Some selected amenities do not exist",
            statusCode: StatusCodes.Status400BadRequest);

    private async Task<List<Tag>?> LoadTagsAsync(List<Guid>? ids)
    {
        var distinct = ids?.Distinct().ToList() ?? [];
        if (distinct.Count == 0)
            return [];

        var found = await db.Tags
            .Where(t => t.IsActive && distinct.Contains(t.Id))
            .ToListAsync();

        return found.Count == distinct.Count ? found : null;
    }

    private static bool HighlightsWithinLimit(List<Tag> tags) =>
        tags.Count(t => t.Kind == TagKind.Highlight) <= MaxHighlights;

    private ObjectResult TagsError() =>
        Problem(
            title: "Some selected tags do not exist",
            statusCode: StatusCodes.Status400BadRequest);

    private ObjectResult HighlightsError() =>
        Problem(
            title: "You can choose up to 2 highlights",
            statusCode: StatusCodes.Status400BadRequest);

    private static void Apply(Accommodation a, AccommodationRequest r)
    {
        a.Type = r.Type;
        a.Country = r.Country?.Trim();
        a.City = r.City?.Trim();
        a.Street = r.Street?.Trim();
        a.Building = r.Building?.Trim();
        a.PostalCode = r.PostalCode?.Trim();
        a.Title = r.Title?.Trim();
        a.Description = r.Description?.Trim();
        a.CheckInFrom = r.CheckInFrom;
        a.CheckOutUntil = r.CheckOutUntil;
        a.QuietHoursFrom = r.QuietHoursFrom;
        a.PetsAllowed = r.PetsAllowed;
        a.SmokingAllowed = r.SmokingAllowed;
        a.EventsAllowed = r.EventsAllowed;
        a.AdditionalRules = r.AdditionalRules?.Trim();
        a.CheckInMethod = r.CheckInMethod;
        a.CheckInInstructions = r.CheckInInstructions?.Trim();
        a.InstantBook = r.InstantBook;
        a.MinNights = r.MinNights;
        a.MaxNights = r.MaxNights;
        a.AdvanceNoticeDays = r.AdvanceNoticeDays;
        a.CancellationPolicy = r.CancellationPolicy;
        a.RegistrationNumber = r.RegistrationNumber?.Trim();
    }

    private static AccommodationDto ToDto(Accommodation a) => new(
        a.Id, a.Status, a.CreatedAt, a.Type,
        a.Country, a.City, a.Street, a.Building, a.PostalCode,
        a.Title, a.Description,
        a.CheckInFrom, a.CheckOutUntil, a.QuietHoursFrom,
        a.PetsAllowed, a.SmokingAllowed, a.EventsAllowed,
        a.AdditionalRules, a.CheckInMethod, a.CheckInInstructions,
        a.InstantBook, a.MinNights, a.MaxNights, a.AdvanceNoticeDays,
        a.CancellationPolicy, a.RegistrationNumber,
        a.Amenities
            .OrderBy(x => x.Group).ThenBy(x => x.SortOrder)
            .Select(x => new AmenityDto(x.Id, x.Code, x.Name, x.Group))
            .ToList(),
        a.Tags
            .OrderBy(x => x.Kind).ThenBy(x => x.SortOrder)
            .Select(x => new TagDto(x.Id, x.Code, x.Name, x.Kind))
            .ToList());
}