using BookingServis.Api.Common;
using BookingServis.Application.Favorites;
using BookingServis.Application.Search.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Favorites;

[ApiController]
[Route("api/favorites")]
[Produces("application/json")]
[Authorize]
public class FavoritesController(IFavoriteService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<SearchItemDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<SearchItemDto>>> GetAll(CancellationToken ct)
    {
        var items = await service.GetAsync(User.GetUserId(), ct);
        return Ok(items);
    }

    [HttpPut("{accommodationId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Add(Guid accommodationId, CancellationToken ct)
    {
        await service.AddAsync(User.GetUserId(), accommodationId, ct);
        return NoContent();
    }

    [HttpDelete("{accommodationId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> Remove(Guid accommodationId, CancellationToken ct)
    {
        await service.RemoveAsync(User.GetUserId(), accommodationId, ct);
        return NoContent();
    }
}
