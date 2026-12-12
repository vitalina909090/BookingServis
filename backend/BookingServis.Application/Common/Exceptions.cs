namespace BookingServis.Application.Common;

public class BusinessRuleException(string message) : Exception(message);

public class NotFoundException(string? message = null) : Exception(message ?? "Not found");

public class PublishValidationException(List<string> missing) : Exception("The listing is not complete")
{
    public List<string> Missing { get; } = missing;
}
