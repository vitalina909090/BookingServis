using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Common;
using BookingServis.Application.Search;
using BookingServis.Application.Search.Dtos;
using BookingServis.Application.Search.Services;
using BookingServis.Domain.Catalog;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Search;

[ApiController]
[Route("api/listings")]
[Produces("application/json")]
[AllowAnonymous]
public class ListingsController(IAppDbContext db, IHostReader hosts, IListingSearchService search) : ControllerBase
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
            .Include(a => a.Photos)
            .AsSplitQuery()
            .OrderByDescending(a => a.CreatedAt);

        if (take is > 0)
            query = query.Take(Math.Min(take.Value, MaxTake));

        var items = await query.ToListAsync(ct);

        return Ok(items.Select(a => a.ToListingDto()).ToList());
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
            .Include(a => a.Photos)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id, ct);

        if (item is null)
            throw new NotFoundException();

        var host = await hosts.GetAsync(item.OwnerId, ct);
        if (host is null)
            throw new NotFoundException();

        return Ok(new ListingDetailDto(item.ToListingDto(), host, ReviewsDto.Empty));
    }

    [HttpGet("search")]
    [ProducesResponseType<SearchResultDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<SearchResultDto>> Search([FromQuery] ListingSearchRequest request, CancellationToken ct)
    => Ok(await search.SearchAsync(request, ct));

    [HttpGet("map")]
    [ProducesResponseType<List<MapPointDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<MapPointDto>>> Map([FromQuery] ListingSearchRequest request, CancellationToken ct)
        => Ok(await search.MapAsync(request, ct));

    [HttpGet("price-histogram")]
    [ProducesResponseType<PriceHistogramDto>(StatusCodes.Status200OK)]
    public async Task<ActionResult<PriceHistogramDto>> PriceHistogram([FromQuery] ListingSearchRequest request, CancellationToken ct)
        => Ok(await search.PriceHistogramAsync(request, ct));

    [HttpGet("destinations")]
    [ProducesResponseType<List<DestinationDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<DestinationDto>>> Destinations([FromQuery] string? q, CancellationToken ct)
        => Ok(await search.DestinationsAsync(q, ct));

    private IQueryable<Accommodation> Published() =>
        db.Accommodations.Where(a => a.Status == AccommodationStatus.Published);
}
