using BookingServis.Application.Catalog;
using BookingServis.Application.Search.Dtos;

namespace BookingServis.Application.Wishlists.Dtos;

// One card on the wishlists page: name, how many stays, cheapest price, and cover photos.
public record WishlistSummaryDto(
    Guid Id,
    string Name,
    int StaysCount,
    decimal? PriceFrom,
    List<PhotoDto> Photos);

// One list with its stays, in the same shape as search results so StayCard can render them.
public record WishlistDetailDto(Guid Id, string Name, List<SearchItemDto> Stays);

// Whether a stay is in one of the traveler's lists, used by the "Save to a wishlist" dialog.
public record WishlistMembershipDto(Guid Id, string Name, bool Contains);

public record CreateWishlistRequest(string Name);
