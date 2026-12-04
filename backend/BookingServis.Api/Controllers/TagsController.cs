using BookingServis.Api.Accommodations;
using BookingServis.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Controllers;

[ApiController]
[Route("api/tags")]
[Produces("application/json")]
[Authorize]
public class TagsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<TagDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<TagDto>>> GetAll()
    {
        var items = await db.Tags
            .Where(t => t.IsActive)
            .OrderBy(t => t.Kind)
            .ThenBy(t => t.SortOrder)
            .Select(t => new TagDto(t.Id, t.Code, t.Name, t.Kind))
            .ToListAsync();

        return Ok(items);
    }
}