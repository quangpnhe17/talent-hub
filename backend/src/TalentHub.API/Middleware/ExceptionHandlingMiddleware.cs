using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;

namespace TalentHub.API.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers["X-Correlation-Id"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(correlationId))
        {
            correlationId = context.TraceIdentifier;
        }
        context.Items["CorrelationId"] = correlationId;
        context.Response.Headers["X-Correlation-Id"] = correlationId;

        try
        {
            await _next(context);
        }
        catch (AppException ex)
        {
            await WriteProblemAsync(context, ex.StatusCode, ex.Code, ex.Message, ex.Errors, correlationId);
        }
        catch (DbUpdateConcurrencyException)
        {
            await WriteProblemAsync(
                context,
                StatusCodes.Status412PreconditionFailed,
                MessageCodes.PreconditionFailed,
                MessageCodes.PreconditionFailed,
                null,
                correlationId);
        }
        catch (DbUpdateException ex)
        {
            _logger.LogWarning(ex, "Database constraint violation. TraceId={TraceId}", correlationId);
            await WriteProblemAsync(
                context,
                StatusCodes.Status409Conflict,
                MessageCodes.DbConflict,
                MessageCodes.DbConflict,
                null,
                correlationId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception. TraceId={TraceId}", correlationId);
            await WriteProblemAsync(
                context,
                StatusCodes.Status500InternalServerError,
                MessageCodes.InternalError,
                MessageCodes.InternalError,
                null,
                correlationId);
        }
    }

    private static async Task WriteProblemAsync(
        HttpContext context,
        int status,
        string code,
        string detail,
        IDictionary<string, string[]>? errors,
        string traceId)
    {
        if (context.Response.HasStarted) return;

        context.Response.StatusCode = status;
        context.Response.ContentType = "application/problem+json";

        var messageCode = NormalizeMessageCode(code);
        var payload = new Dictionary<string, object?>
        {
            ["type"] = $"https://talenthub.local/errors/{code.ToLowerInvariant()}",
            ["title"] = GetTitleCode(status),
            ["status"] = status,
            ["detail"] = detail,
            ["code"] = code,
            ["messageCode"] = messageCode,
            ["traceId"] = traceId
        };

        if (errors is not null && errors.Count > 0)
        {
            payload["errors"] = errors;
        }

        await context.Response.WriteAsync(JsonSerializer.Serialize(payload, JsonOptions));
    }

    private static string NormalizeMessageCode(string code)
        => code.Contains('.') ? code : $"ERR.{code}";

    private static string GetTitleCode(int status) => status switch
    {
        400 => "HTTP.BAD_REQUEST",
        401 => "HTTP.UNAUTHORIZED",
        403 => "HTTP.FORBIDDEN",
        404 => "HTTP.NOT_FOUND",
        409 => "HTTP.CONFLICT",
        412 => "HTTP.PRECONDITION_FAILED",
        422 => "HTTP.UNPROCESSABLE_ENTITY",
        428 => "HTTP.PRECONDITION_REQUIRED",
        429 => "HTTP.TOO_MANY_REQUESTS",
        _ => "HTTP.INTERNAL_ERROR"
    };
}
