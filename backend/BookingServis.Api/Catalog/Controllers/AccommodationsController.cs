using BookingServis.Api.Common;
using BookingServis.Application.Catalog;
using BookingServis.Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Catalog;

[ApiController]
[Route("api/accommodations")]
[Produces("application/json")]
[Authorize(Roles = Roles.Owner)]
public class AccommodationsController(IAccommodationService service) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<AccommodationDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<AccommodationDto>>> GetMine(CancellationToken ct)
    {
        var items = await service.GetMineAsync(User.GetUserId(), ct);
        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<AccommodationDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AccommodationDto>> GetById(Guid id, CancellationToken ct)
    {
        var item = await service.GetByIdAsync(User.GetUserId(), id, ct);
        if (item is null)
            return NotFound();

        return Ok(item);
    }

    [HttpPost]
    [ProducesResponseType<AccommodationDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<AccommodationDto>> Create(AccommodationRequest request, CancellationToken ct)
    {
        var dto = await service.CreateAsync(User.GetUserId(), request, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType<AccommodationDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<AccommodationDto>> Update(Guid id, AccommodationRequest request, CancellationToken ct)
    {
        var dto = await service.UpdateAsync(User.GetUserId(), id, request, ct);
        if (dto is null)
            return NotFound();

        return Ok(dto);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var deleted = await service.DeleteAsync(User.GetUserId(), id, ct);
        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
