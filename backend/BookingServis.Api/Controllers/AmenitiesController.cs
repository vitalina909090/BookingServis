using BookingServis.Api.Accommodations;
using BookingServis.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Controllers;

[ApiController]
[Route("api/amenities")]
[Produces("application/json")]
[Authorize]
public class AmenitiesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<AmenityDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<AmenityDto>>> GetAll()
    {
        var items = await db.Amenities
            .Where(a => a.IsActive)
            .OrderBy(a => a.Group)
            .ThenBy(a => a.SortOrder)
            .Select(a => new AmenityDto(a.Id, a.Code, a.Name, a.Group))
            .ToListAsync();

        return Ok(items);
    }
}