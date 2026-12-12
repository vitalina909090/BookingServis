using BookingServis.Api.Catalog;
using BookingServis.Application.Common;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace BookingServis.Api.Common;

public class ApiExceptionHandler : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        ProblemDetails problem;

        if (exception is PublishValidationException publishError)
        {
            problem = publishError.Missing.ToProblem();
        }
        else if (exception is BusinessRuleException)
        {
            problem = new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Title = exception.Message
            };
        }
        else if (exception is NotFoundException)
        {
            problem = new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Not found"
            };
        }
        else if (exception is UnauthorizedAccessException)
        {
            problem = new ProblemDetails
            {
                Status = StatusCodes.Status401Unauthorized,
                Title = "Unauthorized"
            };
        }
        else
        {
            return false;
        }

        httpContext.Response.StatusCode = problem.Status ?? StatusCodes.Status400BadRequest;
        await httpContext.Response.WriteAsJsonAsync(
            problem, problem.GetType(), options: null,
            contentType: "application/problem+json", cancellationToken: cancellationToken);
        return true;
    }
}
