using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController : ControllerBase
{
    public const string RefreshCookieName = "th_refresh";

    private readonly AuthService _auth;
    private readonly ICurrentUser _currentUser;
    private readonly HashSet<string> _allowedOrigins;

    public AuthController(AuthService auth, ICurrentUser currentUser, IConfiguration configuration)
    {
        _auth = auth;
        _currentUser = currentUser;
        var raw = Environment.GetEnvironmentVariable("ALLOWED_ORIGINS")
            ?? configuration["AllowedOrigins"]
            ?? "http://localhost:5173";
        _allowedOrigins = raw
            .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
            .ToHashSet(StringComparer.OrdinalIgnoreCase);
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest req, CancellationToken ct)
    {
        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var result = await _auth.LoginAsync(req, ip, ct);
        SetRefreshCookie(result.RefreshTokenPlain, result.RefreshExpiresAt);
        return Ok(result.Body);
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<ActionResult<LoginResponse>> Refresh(CancellationToken ct)
    {
        ValidateOrigin();
        var cookie = Request.Cookies[RefreshCookieName];
        var result = await _auth.RefreshAsync(cookie, ct);
        SetRefreshCookie(result.RefreshTokenPlain, result.RefreshExpiresAt);
        return Ok(result.Body);
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        ValidateOrigin();
        var cookie = Request.Cookies[RefreshCookieName];
        await _auth.LogoutAsync(cookie, _currentUser.IsAuthenticated ? _currentUser.EmployeeId : null, ct);
        ClearRefreshCookie();
        return Ok(new { messageCode = MessageCodes.LogoutSuccess });
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<AuthUserDto>> Me(CancellationToken ct)
    {
        var dto = await _auth.GetMeAsync(_currentUser.UserId, ct);
        return Ok(dto);
    }

    [HttpPost("change-password")]
    [Authorize]
    public async Task<ActionResult<LoginResponse>> ChangePassword([FromBody] ChangePasswordRequest req, CancellationToken ct)
    {
        var result = await _auth.ChangePasswordAsync(_currentUser.UserId, req, ct);
        SetRefreshCookie(result.RefreshTokenPlain, result.RefreshExpiresAt);
        return Ok(result.Body);
    }

    private void ValidateOrigin()
    {
        var origin = Request.Headers.Origin.FirstOrDefault();
        if (!string.IsNullOrWhiteSpace(origin) && !_allowedOrigins.Contains(origin))
        {
            throw AppException.Forbidden("INVALID_ORIGIN", "Origin không được phép thực hiện thao tác này.");
        }
    }

    private void SetRefreshCookie(string tokenPlain, DateTime expiresAt)
    {
        Response.Cookies.Append(RefreshCookieName, tokenPlain, new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps,
            SameSite = SameSiteMode.Lax,
            Path = "/api/v1/auth",
            Expires = new DateTimeOffset(DateTime.SpecifyKind(expiresAt, DateTimeKind.Utc))
        });
    }

    private void ClearRefreshCookie()
    {
        Response.Cookies.Delete(RefreshCookieName, new CookieOptions
        {
            HttpOnly = true,
            Secure = Request.IsHttps,
            SameSite = SameSiteMode.Lax,
            Path = "/api/v1/auth"
        });
    }
}

