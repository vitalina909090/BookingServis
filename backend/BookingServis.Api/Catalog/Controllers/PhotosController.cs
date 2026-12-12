using BookingServis.Api.Common;
using BookingServis.Application.Catalog;
using BookingServis.Domain.Catalog;
using BookingServis.Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Catalog;

[ApiController]
[Route("api/accommodations/{accommodationId:guid}/photos")]
[Produces("application/json")]
[Authorize(Roles = Roles.Owner)]
public class PhotosController(IPhotoService service) : ControllerBase
{
    [HttpPost]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(PhotoRules.MaxFileBytes + 1024 * 1024)]
    [ProducesResponseType<PhotoDto>(StatusCodes.Status201Created)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<PhotoDto>> Upload(
        Guid accommodationId, [FromForm] IFormFile file, CancellationToken ct)
    {
        await using var stream = file.OpenReadStream();
        var dto = await service.UploadAsync(
            User.GetUserId(), accommodationId, file.FileName, file.ContentType, file.Length, stream, ct);
        return StatusCode(StatusCodes.Status201Created, dto);
    }

    [HttpDelete("{photoId:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid accommodationId, Guid photoId, CancellationToken ct)
    {
        await service.DeleteAsync(User.GetUserId(), accommodationId, photoId, ct);
        return NoContent();
    }

    [HttpPut("order")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Reorder(
        Guid accommodationId, ReorderPhotosRequest request, CancellationToken ct)
    {
        await service.ReorderAsync(User.GetUserId(), accommodationId, request.PhotoIds, ct);
        return NoContent();
    }
}
