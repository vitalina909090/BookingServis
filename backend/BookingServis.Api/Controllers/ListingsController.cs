using BookingServis.Api.Accommodations;
using BookingServis.Api.Data;
using BookingServis.Api.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Api.Controllers;

[ApiController]
[Route("api/listings")]
[Produces("application/json")]
[AllowAnonymous]
public class ListingsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<List<ListingDto>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<List<ListingDto>>> GetAll()
    {
        var items = await db.Accommodations
            .Where(a => a.Status == AccommodationStatus.Published)
            .Include(a => a.Amenities)
            .Include(a => a.Tags)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .OrderByDescending(a => a.CreatedAt)
            .ToListAsync();

        return Ok(items.Select(ToDto).ToList());
    }

    private static ListingDto ToDto(Accommodation a) => new(
        a.Id, a.Type, a.Title, a.Description, a.Country, a.City,
        a.CheckInFrom, a.CheckOutUntil, a.QuietHoursFrom,
        a.PetsAllowed, a.SmokingAllowed, a.EventsAllowed,
        a.AdditionalRules, a.InstantBook, a.MinNights, a.MaxNights,
        a.AdvanceNoticeDays, a.CancellationPolicy,
        a.Amenities
            .OrderBy(x => x.Group).ThenBy(x => x.SortOrder)
            .Select(x => new AmenityDto(x.Id, x.Code, x.Name, x.Group))
            .ToList(),
        a.Tags
            .OrderBy(x => x.Kind).ThenBy(x => x.SortOrder)
            .Select(x => new TagDto(x.Id, x.Code, x.Name, x.Kind))
            .ToList(),
        a.RoomTypes
            .OrderBy(r => r.Name)
            .Select(r => new RoomTypeDto(
                r.Id, r.AccommodationId, r.Name, r.Quantity,
                r.MaxGuests, r.Bedrooms, r.Beds, r.Bathrooms, r.SizeSquareMeters,
                r.PricePerNight, r.CleaningFee,
                r.WeekendPremiumPercent, r.WeeklyDiscountPercent, r.MonthlyDiscountPercent))
            .ToList());
}