using BookingServis.Application.Search;

namespace BookingServis.Application.Abstractions.Identity;

public interface IHostReader
{
    Task<HostDto?> GetAsync(Guid ownerId, CancellationToken ct);
}
