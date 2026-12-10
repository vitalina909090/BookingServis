using System.Security.Claims;
using BookingServis.Api.Accommodations;
using BookingServis.Api.Data;
using BookingServis.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Controllers;

[ApiController]
[Route("api/accommodations/{id:guid}/publish")]
[Produces("application/json")]
[Authorize(Roles = Roles.Owner)]
public class AccommodationPublishController(AppDbContext db) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Publish(Guid id)
    {
        var userId = Guid.Parse(User.FindFirstValue("sub")!);

        var item = await db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == id && a.OwnerId == userId);

        if (item is null)
            return NotFound();

        var missing = PublishRules.FindMissing(item, item.RoomTypes);
        if (missing.Count > 0)
            return ValidationProblem(PublishRules.ToProblem(missing));

        item.Status = AccommodationStatus.Published;
        await db.SaveChangesAsync();

        return NoContent();
    }
}