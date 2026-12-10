namespace BookingServis.Application.Common;

/// <summary>Нарушено бизнес-правило. API отвечает 400.</summary>
public class BusinessRuleException(string message) : Exception(message);

/// <summary>Объект не найден (или не принадлежит пользователю). API отвечает 404.</summary>
public class NotFoundException(string? message = null) : Exception(message ?? "Not found");

/// <summary>Объект нельзя опубликовать: не заполнены обязательные поля. API отвечает 400 со списком полей.</summary>
public class PublishValidationException(List<string> missing) : Exception("The listing is not complete")
{
    public List<string> Missing { get; } = missing;
}
