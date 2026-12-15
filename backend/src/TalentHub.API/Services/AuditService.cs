using TalentHub.API.Repositories;
using System.Text.Json;
using System.Text.Json.Nodes;
using TalentHub.API.Services;
using TalentHub.API.Models;

namespace TalentHub.API.Services;

public class AuditService : IAuditService
{
    private static readonly HashSet<string> SecretFieldNames = new(StringComparer.OrdinalIgnoreCase)
    {
        "password", "passwordHash", "oldPassword", "newPassword", "temporaryPassword",
        "token", "tokenHash", "accessToken", "refreshToken", "secret", "signingKey"
    };

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    private readonly IUnitOfWork _uow;
    private readonly ICurrentUser _currentUser;

    public AuditService(IUnitOfWork uow, ICurrentUser currentUser)
    {
        _uow = uow;
        _currentUser = currentUser;
    }

    public void Add(
        Guid? actorId,
        string action,
        string entityType,
        string entityId,
        object? before = null,
        object? after = null,
        string? reason = null,
        string? correlationId = null)
    {
        _uow.AuditLogs.Add(new AuditLog
        {
            ActorId = actorId ?? (_currentUser.IsAuthenticated ? _currentUser.EmployeeId : null),
            Action = action,
            EntityType = entityType,
            EntityId = entityId,
            BeforeJson = SerializeRedacted(before),
            AfterJson = SerializeRedacted(after),
            Reason = reason,
            CorrelationId = string.IsNullOrWhiteSpace(correlationId)
                ? (_currentUser.CorrelationId ?? Guid.NewGuid().ToString("N"))
                : correlationId
        });
    }

    public static string? SerializeRedacted(object? obj)
    {
        if (obj is null) return null;
        var node = JsonSerializer.SerializeToNode(obj, JsonOptions);
        if (node is null) return null;
        RedactNode(node);
        return node.ToJsonString(JsonOptions);
    }

    private static void RedactNode(JsonNode node)
    {
        if (node is JsonObject obj)
        {
            foreach (var key in obj.Select(kv => kv.Key).ToList())
            {
                if (SecretFieldNames.Contains(key))
                {
                    obj[key] = "[REDACTED]";
                }
                else if (obj[key] is not null)
                {
                    RedactNode(obj[key]!);
                }
            }
        }
        else if (node is JsonArray arr)
        {
            foreach (var item in arr)
            {
                if (item is not null) RedactNode(item);
            }
        }
    }
}



