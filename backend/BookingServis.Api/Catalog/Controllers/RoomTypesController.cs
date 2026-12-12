using BookingServis.Api.Common;
using BookingServis.Application.Catalog;
using BookingServis.Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Catalog;

[ApiController]
[Route("api/accommodations/{accommodationId:guid}/room-types")]
[Produces("application/json")]
[Authorize(Roles = Roles.Owner)]
public class RoomTypesController(IRoomTypeService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<RoomTypeDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<RoomTypeDto>>> GetAll(Guid accommodationId, CancellationToken ct)
    {
        var items = await service.GetAllAsync(accommodationId, User.GetUserId(), ct);
        if (items is null)
            return NotFound();

        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<RoomTypeDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomTypeDto>> GetById(Guid accommodationId, Guid id, CancellationToken ct)
    {
        var item = await service.GetByIdAsync(accommodationId, User.GetUserId(), id, ct);
        if (item is null)
            return NotFound();

        return Ok(item);
    }

    [HttpPost]
    [ProducesResponseType<RoomTypeDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomTypeDto>> Create(Guid accommodationId, RoomTypeRequest request, CancellationToken ct)
    {
        var dto = await service.CreateAsync(accommodationId, User.GetUserId(), request, ct);
        return CreatedAtAction(nameof(GetById), new { accommodationId, id = dto.Id }, dto);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType<RoomTypeDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomTypeDto>> Update(Guid accommodationId, Guid id, RoomTypeRequest request, CancellationToken ct)
    {
        var dto = await service.UpdateAsync(accommodationId, User.GetUserId(), id, request, ct);
        if (dto is null)
            return NotFound();

        return Ok(dto);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid accommodationId, Guid id, CancellationToken ct)
    {
        var deleted = await service.DeleteAsync(accommodationId, User.GetUserId(), id, ct);
        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
