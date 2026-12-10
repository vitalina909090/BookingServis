using BookingServis.Application.Common;
using BookingServis.Application.Abstractions.Persistence;
using BookingServis.Application.Catalog;
using BookingServis.Domain.Catalog;
using BookingServis.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Application.Catalog;

public class RoomTypeService(IAppDbContext db) : IRoomTypeService
{
    public async Task<List<RoomTypeDto>> GetAllAsync(Guid accommodationId, Guid ownerId, CancellationToken ct)
    {
        if (!await OwnsAccommodationAsync(accommodationId, ownerId, ct))
            return [];

        var items = await db.RoomTypes
            .Where(r => r.AccommodationId == accommodationId)
            .OrderBy(r => r.Name)
            .ToListAsync(ct);

        return items.Select(ToDto).ToList();
    }

    public async Task<RoomTypeDto?> GetByIdAsync(Guid accommodationId, Guid ownerId, Guid id, CancellationToken ct)
    {
        var item = await FindAsync(accommodationId, ownerId, id, ct);
        return item is null ? null : ToDto(item);
    }

    public async Task<RoomTypeDto> CreateAsync(Guid accommodationId, Guid ownerId, RoomTypeRequest request, CancellationToken ct)
    {
        if (!await OwnsAccommodationAsync(accommodationId, ownerId, ct))
            throw new NotFoundException();

        var item = new RoomType { Id = Guid.NewGuid(), AccommodationId = accommodationId };
        Apply(item, request);

        db.RoomTypes.Add(item);
        await db.SaveChangesAsync(ct);

        return ToDto(item);
    }

    public async Task<RoomTypeDto?> UpdateAsync(Guid accommodationId, Guid ownerId, Guid id, RoomTypeRequest request, CancellationToken ct)
    {
        var accommodation = await FindAccommodationAsync(accommodationId, ownerId, ct);
        var item = accommodation?.RoomTypes.FirstOrDefault(r => r.Id == id);
        if (accommodation is null || item is null)
            return null;

        Apply(item, request);

        if (accommodation.Status == AccommodationStatus.Published)
        {
            var missing = PublishRules.FindMissing(accommodation, accommodation.RoomTypes);
            if (missing.Count > 0)
                throw new InvalidOperationException(string.Join(", ", missing));
        }

        await db.SaveChangesAsync(ct);

        return ToDto(item);
    }

    public async Task<bool> DeleteAsync(Guid accommodationId, Guid ownerId, Guid id, CancellationToken ct)
    {
        var accommodation = await FindAccommodationAsync(accommodationId, ownerId, ct);
        var item = accommodation?.RoomTypes.FirstOrDefault(r => r.Id == id);
        if (accommodation is null || item is null)
            return false;

        if (accommodation.Status == AccommodationStatus.Published)
        {
            var remaining = accommodation.RoomTypes.Where(r => r.Id != id).ToList();
            var missing = PublishRules.FindMissing(accommodation, remaining);
            if (missing.Count > 0)
                throw new InvalidOperationException(string.Join(", ", missing));
        }

        db.RoomTypes.Remove(item);
        await db.SaveChangesAsync(ct);

        return true;
    }

    private Task<bool> OwnsAccommodationAsync(Guid accommodationId, Guid ownerId, CancellationToken ct) =>
        db.Accommodations.AnyAsync(a => a.Id == accommodationId && a.OwnerId == ownerId, ct);

    private Task<Accommodation?> FindAccommodationAsync(Guid accommodationId, Guid ownerId, CancellationToken ct) =>
        db.Accommodations
            .Include(a => a.Amenities)
            .Include(a => a.RoomTypes)
            .AsSplitQuery()
            .FirstOrDefaultAsync(a => a.Id == accommodationId && a.OwnerId == ownerId, ct);

    private Task<RoomType?> FindAsync(Guid accommodationId, Guid ownerId, Guid id, CancellationToken ct) =>
        db.RoomTypes.FirstOrDefaultAsync(r =>
            r.Id == id &&
            r.AccommodationId == accommodationId &&
            r.Accommodation.OwnerId == ownerId, ct);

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