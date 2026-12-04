using System.Security.Claims;
using BookingServis.Api.Accommodations;
using BookingServis.Api.Data;
using BookingServis.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Controllers;

[ApiController]
[Route("api/accommodations/{accommodationId:guid}/room-types")]
[Produces("application/json")]
[Authorize(Roles = Roles.Owner)]
public class RoomTypesController(AppDbContext db) : ControllerBase
{
    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue("sub")!);

    [HttpGet]
    [ProducesResponseType<List<RoomTypeDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<RoomTypeDto>>> GetAll(Guid accommodationId)
    {
        if (!await OwnsAccommodationAsync(accommodationId))
            return NotFound();

        var items = await db.RoomTypes
            .Where(r => r.AccommodationId == accommodationId)
            .OrderBy(r => r.Name)
            .ToListAsync();

        return Ok(items.Select(ToDto).ToList());
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType<RoomTypeDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomTypeDto>> GetById(Guid accommodationId, Guid id)
    {
        var item = await FindAsync(accommodationId, id);
        return item is null ? NotFound() : Ok(ToDto(item));
    }

    [HttpPost]
    [ProducesResponseType<RoomTypeDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomTypeDto>> Create(Guid accommodationId, RoomTypeRequest request)
    {
        if (!await OwnsAccommodationAsync(accommodationId))
            return NotFound();

        var item = new RoomType { Id = Guid.NewGuid(), AccommodationId = accommodationId };
        Apply(item, request);

        db.RoomTypes.Add(item);
        await db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { accommodationId, id = item.Id }, ToDto(item));
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType<RoomTypeDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ValidationProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<RoomTypeDto>> Update(Guid accommodationId, Guid id, RoomTypeRequest request)
    {
        var item = await FindAsync(accommodationId, id);
        if (item is null)
            return NotFound();

        Apply(item, request);
        await db.SaveChangesAsync();

        return Ok(ToDto(item));
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid accommodationId, Guid id)
    {
        var item = await FindAsync(accommodationId, id);
        if (item is null)
            return NotFound();

        db.RoomTypes.Remove(item);
        await db.SaveChangesAsync();

        return NoContent();
    }

    private Task<bool> OwnsAccommodationAsync(Guid accommodationId) =>
        db.Accommodations.AnyAsync(a => a.Id == accommodationId && a.OwnerId == CurrentUserId);

    private Task<RoomType?> FindAsync(Guid accommodationId, Guid id) =>
        db.RoomTypes.FirstOrDefaultAsync(r =>
            r.Id == id &&
            r.AccommodationId == accommodationId &&
            r.Accommodation.OwnerId == CurrentUserId);

    private static void Apply(RoomType r, RoomTypeRequest req)
    {
        r.Name = req.Name.Trim();
        r.Quantity = req.Quantity;
        r.MaxGuests = req.MaxGuests;
        r.Bedrooms = req.Bedrooms;
        r.Beds = req.Beds;
        r.Bathrooms = req.Bathrooms;
        r.SizeSquareMeters = req.SizeSquareMeters;
        r.PricePerNight = req.PricePerNight;
        r.CleaningFee = req.CleaningFee;
        r.WeekendPremiumPercent = req.WeekendPremiumPercent;
        r.WeeklyDiscountPercent = req.WeeklyDiscountPercent;
        r.MonthlyDiscountPercent = req.MonthlyDiscountPercent;
    }

    private static RoomTypeDto ToDto(RoomType r) => new(
        r.Id, r.AccommodationId, r.Name, r.Quantity,
        r.MaxGuests, r.Bedrooms, r.Beds, r.Bathrooms, r.SizeSquareMeters,
        r.PricePerNight, r.CleaningFee,
        r.WeekendPremiumPercent, r.WeeklyDiscountPercent, r.MonthlyDiscountPercent);
}