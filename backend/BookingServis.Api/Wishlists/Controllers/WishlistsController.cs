using BookingServis.Api.Common;
using BookingServis.Application.Wishlists.Dtos;
using BookingServis.Application.Wishlists.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Wishlists;

[ApiController]
[Route("api/wishlists")]
[Produces("application/json")]
[Authorize]
public class WishlistsController(IWishlistService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<WishlistSummaryDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<WishlistSummaryDto>>> GetAll(CancellationToken ct)
    {
        var lists = await service.GetListsAsync(User.GetUserId(), ct);
        return Ok(lists);
    }

    [HttpPost]
    [ProducesResponseType<WishlistSummaryDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<WishlistSummaryDto>> Create([FromBody] CreateWishlistRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(User.GetUserId(), request.Name, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    // Ids of every stay saved in any list. Used to fill the hearts.
    [HttpGet("saved")]
    [ProducesResponseType<List<Guid>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<Guid>>> GetSaved(CancellationToken ct)
    {
        var ids = await service.GetSavedStayIdsAsync(User.GetUserId(), ct);
        return Ok(ids);
    }

    // For one stay: each of the traveler's lists and whether the stay is in it.
    [HttpGet("for/{accommodationId:guid}")]
    [ProducesResponseType<List<WishlistMembershipDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<WishlistMembershipDto>>> GetMembership(Guid accommodationId, CancellationToken ct)
    {
        var memberships = await service.GetMembershipAsync(User.GetUserId(), accommodationId, ct);
        return Ok(memberships);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<WishlistDetailDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<WishlistDetailDto>> Get(Guid id, CancellationToken ct)
    {
        var list = await service.GetAsync(User.GetUserId(), id, ct);
        return Ok(list);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        await service.DeleteAsync(User.GetUserId(), id, ct);
        return NoContent();
    }

    [HttpPut("{id:guid}/stays/{accommodationId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> AddStay(Guid id, Guid accommodationId, CancellationToken ct)
    {
        await service.AddStayAsync(User.GetUserId(), id, accommodationId, ct);
        return NoContent();
    }

    [HttpDelete("{id:guid}/stays/{accommodationId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RemoveStay(Guid id, Guid accommodationId, CancellationToken ct)
    {
        await service.RemoveStayAsync(User.GetUserId(), id, accommodationId, ct);
        return NoContent();
    }
}
