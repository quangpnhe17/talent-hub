namespace TalentHub.API.Services;

public interface IClock
{
    DateTime UtcNow { get; }
    DateOnly TodayVn { get; }
}

public interface ICurrentUser
{
    bool IsAuthenticated { get; }
    Guid UserId { get; }
    Guid EmployeeId { get; }
    int RolesMask { get; }
    string CorrelationId { get; }
    bool IsHrbp { get; }
    bool IsHead { get; }
    bool IsSysAdmin { get; }
    bool IsEmployee { get; }
}

public interface IFileStorage
{
    Task<string> SaveAsync(Stream content, string extension, CancellationToken ct = default);
    Task<Stream?> OpenReadAsync(string storageKey, CancellationToken ct = default);
    Task DeleteIfExistsAsync(string storageKey, CancellationToken ct = default);
}

public interface IAuditService
{
    void Add(
        Guid? actorId,
        string action,
        string entityType,
        string entityId,
        object? before = null,
        object? after = null,
        string? reason = null,
        string? correlationId = null);
}


