using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Catalog;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Catalog;

[ApiController]
[Route("api/tags")]
[Produces("application/json")]
[Authorize]
public class TagsController(IAppDbContext db) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<TagDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<TagDto>>> GetAll(CancellationToken ct)
    {
        var items = await db.Tags
            .Where(t => t.IsActive)
            .OrderBy(t => t.Kind)
            .ThenBy(t => t.SortOrder)
            .Select(t => new TagDto(t.Id, t.Code, t.Name, t.Kind))
            .ToListAsync(ct);

        return Ok(items);
    }
}