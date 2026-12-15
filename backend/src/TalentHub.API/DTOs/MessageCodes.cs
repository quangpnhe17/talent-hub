namespace TalentHub.API.DTOs;

/// <summary>
/// Centralized i18n message codes returned by API responses and ProblemDetails.
/// Frontend resolves these codes via its i18n locale dictionaries (vi / en).
/// </summary>
public static class MessageCodes
{
    public const string ValidationError = "COMMON.VALIDATION_ERROR";
    public const string Unauthorized = "AUTH.UNAUTHORIZED";
    public const string Forbidden = "COMMON.FORBIDDEN";
    public const string NotFound = "COMMON.NOT_FOUND";
    public const string DbConflict = "COMMON.DB_CONFLICT";
    public const string PreconditionFailed = "COMMON.PRECONDITION_FAILED";
    public const string PreconditionRequired = "COMMON.PRECONDITION_REQUIRED";
    public const string InternalError = "COMMON.INTERNAL_ERROR";

    public const string InvalidCredentials = "AUTH.INVALID_CREDENTIALS";
    public const string RateLimited = "AUTH.RATE_LIMITED";
    public const string AccountInactive = "AUTH.ACCOUNT_INACTIVE";
    public const string MissingRefreshToken = "AUTH.MISSING_REFRESH_TOKEN";
    public const string InvalidRefreshToken = "AUTH.INVALID_REFRESH_TOKEN";
    public const string RefreshTokenReuse = "AUTH.REFRESH_TOKEN_REUSE";
    public const string RefreshTokenExpired = "AUTH.REFRESH_TOKEN_EXPIRED";
    public const string InvalidOrigin = "AUTH.INVALID_ORIGIN";
    public const string LogoutSuccess = "AUTH.LOGOUT_SUCCESS";
}
