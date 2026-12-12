using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Catalog;
using BookingServis.Application.Common;
using BookingServis.Application.Search;
using BookingServis.Domain.Catalog;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Search;

[ApiController]
[Route("api/listings")]
[Produces("application/json")]
[AllowAnonymous]
public class ListingsController(IAppDbContext db, IHostReader hosts) : ControllerBase
{
    private const int MaxTake = 50;

    [HttpGet]
    [ProducesResponseType<List<ListingDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<ListingDto>>> GetAll([FromQuery] int? take, CancellationToken ct)
    {
        IQueryable<Accommodation> query = Published()
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .OrderByDescending(a => a.CreatedAt);

        if (take is > 0)
            query = query.Take(Math.Min(take.Value, MaxTake));

        var items = await query.ToListAsync(ct);

        return Ok(items.Select(ToDto).ToList());
    }

    [HttpGet("stats")]
    [ProducesResponseType<ListingStatsDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<ListingStatsDto>> GetStats(CancellationToken ct)
    {
        var total = await Published().CountAsync(ct);

        var countries = await Published()
            .Where(a => a.Country != null)
            .Select(a => a.Country!.ToLower())
            .Distinct()
            .CountAsync(ct);

        var byType = await Published()
            .Where(a => a.Type != null)
            .GroupBy(a => a.Type!.Value)
            .Select(g => new TypeCountDto(g.Key, g.Count()))
            .ToListAsync(ct);

        return Ok(new ListingStatsDto(total, countries, byType));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<ListingDetailDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ListingDetailDto>> GetById(Guid id, CancellationToken ct)
    {
        var item = await Published()
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException();

        var host = await hosts.GetAsync(item.OwnerId, ct)
            ?? throw new NotFoundException();

        return Ok(new ListingDetailDto(ToDto(item), host, ReviewsDto.Empty));
    }

    private IQueryable<Accommodation> Published() =>
        db.Accommodations.Where(a => a.Status == AccommodationStatus.Published);

    private static ListingDto ToDto(Accommodation a) => new(
        a.Id, a.Type, a.Title, a.Description, a.Country, a.City,
        a.CheckInFrom, a.CheckOutUntil, a.QuietHoursFrom,
        a.PetsAllowed, a.SmokingAllowed, a.EventsAllowed,
        a.AdditionalRules, a.InstantBook, a.MinNights, a.MaxNights,
        a.AdvanceNoticeDays, a.CancellationPolicy,
        a.Amenities
            .OrderBy(x => x.Group).ThenBy(x => x.SortOrder)
            .Select(x => new AmenityDto(x.Id, x.Code, x.Name, x.Group))
            .ToList(),
        a.Tags
            .OrderBy(x => x.Kind).ThenBy(x => x.SortOrder)
            .Select(x => new TagDto(x.Id, x.Code, x.Name, x.Kind))
            .ToList(),
        a.RoomTypes
            .OrderBy(r => r.Name)
            .Select(r => new RoomTypeDto(
                r.Id, r.AccommodationId, r.Name, r.Quantity,
                r.MaxGuests, r.Bedrooms, r.Beds, r.Bathrooms, r.SizeSquareMeters,
                r.PricePerNight, r.CleaningFee,
                r.WeekendPremiumPercent, r.WeeklyDiscountPercent, r.MonthlyDiscountPercent))
            .ToList(),
        a.CheckInMethod);
}
