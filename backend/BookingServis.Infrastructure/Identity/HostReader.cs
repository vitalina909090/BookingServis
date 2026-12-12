using BookingServis.Application.Abstractions.Identity;
using BookingServis.Application.Search;
using BookingServis.Domain.Catalog;
using BookingServis.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BookingServis.Infrastructure.Identity;

public class HostReader(AppDbContext db) : IHostReader
{
    public async Task<HostDto?> GetAsync(Guid ownerId, CancellationToken ct)
    {
        var user = await db.Users
            .AsNoTracking()
            .Where(u => u.Id == ownerId)
            .Select(u => new { u.FirstName, u.LastName, u.CreatedAt })
            .FirstOrDefaultAsync(ct);

        if (user is null)
            return null;

        var listings = await db.Accommodations
            .CountAsync(a => a.OwnerId == ownerId && a.Status == AccommodationStatus.Published, ct);

        return new HostDto($"{user.FirstName} {user.LastName}".Trim(), listings, user.CreatedAt);
    }
}
