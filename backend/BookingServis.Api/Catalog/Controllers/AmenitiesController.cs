using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Catalog;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Catalog;

[ApiController]
[Route("api/amenities")]
[Produces("application/json")]
[Authorize]
public class AmenitiesController(IAppDbContext db) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<AmenityDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<AmenityDto>>> GetAll(CancellationToken ct)
    {
        var items = await db.Amenities
            .Where(a => a.IsActive)
            .OrderBy(a => a.Group)
            .ThenBy(a => a.SortOrder)
            .Select(a => new AmenityDto(a.Id, a.Code, a.Name, a.Group))
            .ToListAsync(ct);

        return Ok(items);
    }
}