namespace TalentHub.API.DTOs;

public class AppException : Exception
{
    public int StatusCode { get; }
    public string Code { get; }
    public IDictionary<string, string[]>? Errors { get; }

    public AppException(
        int statusCode,
        string code,
        string message,
        IDictionary<string, string[]>? errors = null) : base(message)
    {
        StatusCode = statusCode;
        Code = code;
        Errors = errors;
    }

    public static AppException BadRequest(string code, string message, IDictionary<string, string[]>? errors = null)
        => new(400, code, message, errors);

    public static AppException Validation(string field, string message)
        => new(400, "VALIDATION_ERROR", message, new Dictionary<string, string[]> { [field] = [message] });

    public static AppException Unauthorized(string code = "UNAUTHORIZED", string message = "Chưa xác thực hoặc phiên đăng nhập không hợp lệ.")
        => new(401, code, message);

    public static AppException Forbidden(string code = "FORBIDDEN", string message = "Bạn không có quyền thực hiện thao tác này.")
        => new(403, code, message);

    public static AppException NotFound(string code = "NOT_FOUND", string message = "Không tìm thấy tài nguyên yêu cầu.")
        => new(404, code, message);

    public static AppException Conflict(string code, string message)
        => new(409, code, message);

    public static AppException PreconditionFailed(string message = "Dữ liệu đã được thay đổi bởi thao tác khác. Vui lòng tải lại.")
        => new(412, "PRECONDITION_FAILED", message);

    public static AppException PreconditionRequired(string message = "Thiếu header If-Match (RowVersion) cho thao tác cập nhật.")
        => new(428, "PRECONDITION_REQUIRED", message);

    public static AppException Unprocessable(string code, string message)
        => new(422, code, message);
}

public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int Total);

public static class RowVersionHelper
{
    public static string ToBase64(byte[] rowVersion) => Convert.ToBase64String(rowVersion);

    public static void VerifyIfMatch(byte[] currentRowVersion, string? ifMatchHeader)
    {
        if (string.IsNullOrWhiteSpace(ifMatchHeader))
            throw AppException.PreconditionRequired();

        var cleaned = ifMatchHeader.Trim().Trim('"');
        if (cleaned.StartsWith("W/", StringComparison.OrdinalIgnoreCase))
            cleaned = cleaned[2..].Trim('"');

        byte[] expected;
        try
        {
            expected = Convert.FromBase64String(cleaned);
        }
        catch (FormatException)
        {
            throw AppException.PreconditionFailed("Giá trị If-Match không hợp lệ.");
        }

        if (!currentRowVersion.SequenceEqual(expected))
            throw AppException.PreconditionFailed();
    }
}

public static class PaginationHelper
{
    public static (int Page, int PageSize) Normalize(int? page, int? pageSize)
    {
        var p = page.GetValueOrDefault(1);
        if (p < 1) p = 1;
        var ps = pageSize.GetValueOrDefault(20);
        if (ps < 1) ps = 20;
        if (ps > 100) ps = 100;
        return (p, ps);
    }

    public static DateOnly? InclusiveEndToExclusive(DateOnly? inclusiveEnd)
        => inclusiveEnd?.AddDays(1);

    public static DateOnly? ExclusiveEndToInclusive(DateOnly? exclusiveEnd)
        => exclusiveEnd?.AddDays(-1);
}
