using System.Collections.Concurrent;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class LoginRateLimiter
{
    private readonly ConcurrentDictionary<string, List<DateTime>> _attempts = new();

    public void CheckAndRecordFailure(string key, DateTime utcNow)
    {
        var list = _attempts.GetOrAdd(key, _ => []);
        lock (list)
        {
            list.RemoveAll(t => (utcNow - t).TotalMinutes >= 1);
            list.Add(utcNow);
        }
    }

    public bool IsLimited(string key, DateTime utcNow)
    {
        if (!_attempts.TryGetValue(key, out var list)) return false;
        lock (list)
        {
            list.RemoveAll(t => (utcNow - t).TotalMinutes >= 1);
            return list.Count >= 5;
        }
    }

    public void Clear(string key) => _attempts.TryRemove(key, out _);
}

public class AuthService
{
    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly IAuditService _audit;
    private readonly LoginRateLimiter _rateLimiter;
    private readonly string _signingKey;
    private readonly string _issuer;
    private readonly string _audience;
    private readonly int _accessTokenMinutes;
    private readonly int _refreshTokenDays;

    public AuthService(
        IUnitOfWork uow,
        IClock clock,
        IPasswordHasher<User> passwordHasher,
        IAuditService audit,
        LoginRateLimiter rateLimiter,
        IConfiguration configuration)
    {
        _uow = uow;
        _clock = clock;
        _passwordHasher = passwordHasher;
        _audit = audit;
        _rateLimiter = rateLimiter;
        _signingKey = Environment.GetEnvironmentVariable("JWT_SIGNING_KEY")
            ?? configuration["Jwt:SigningKey"]
            ?? throw new InvalidOperationException("Jwt:SigningKey missing");
        _issuer = Environment.GetEnvironmentVariable("JWT_ISSUER")
            ?? configuration["Jwt:Issuer"] ?? "TalentHub.Api";
        _audience = Environment.GetEnvironmentVariable("JWT_AUDIENCE")
            ?? configuration["Jwt:Audience"] ?? "TalentHub.Web";
        _accessTokenMinutes = int.TryParse(configuration["Jwt:AccessTokenMinutes"], out var m) ? m : 15;
        _refreshTokenDays = int.TryParse(configuration["Jwt:RefreshTokenDays"], out var d) ? d : 7;
    }

    public async Task<AuthResultWithCookie> LoginAsync(LoginRequest request, string clientIp, CancellationToken ct)
    {
        var normalizedEmail = (request.Email ?? string.Empty).Trim().ToUpperInvariant();
        if (string.IsNullOrWhiteSpace(normalizedEmail) || string.IsNullOrEmpty(request.Password))
        {
            throw AppException.Unauthorized("INVALID_CREDENTIALS", "Email hoặc mật khẩu không đúng.");
        }

        var now = _clock.UtcNow;
        var accountKey = $"acc:{normalizedEmail}";
        var ipKey = $"ip:{clientIp}";
        if (_rateLimiter.IsLimited(accountKey, now) || _rateLimiter.IsLimited(ipKey, now))
        {
            throw new AppException(429, "RATE_LIMITED", "Quá nhiều lần đăng nhập thất bại. Vui lòng thử lại sau 1 phút.");
        }

        var user = await _uow.Users.Query()
            .Include(u => u.Employee)
            .FirstOrDefaultAsync(u => u.Employee.NormalizedEmail == normalizedEmail, ct);

        if (user is null)
        {
            _rateLimiter.CheckAndRecordFailure(accountKey, now);
            _rateLimiter.CheckAndRecordFailure(ipKey, now);
            throw AppException.Unauthorized("INVALID_CREDENTIALS", "Email hoặc mật khẩu không đúng.");
        }

        var verifyResult = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (verifyResult == PasswordVerificationResult.Failed)
        {
            _rateLimiter.CheckAndRecordFailure(accountKey, now);
            _rateLimiter.CheckAndRecordFailure(ipKey, now);
            throw AppException.Unauthorized("INVALID_CREDENTIALS", "Email hoặc mật khẩu không đúng.");
        }

        if (!user.Active || user.Employee.Status != EmployeeStatus.Active)
        {
            throw AppException.Unauthorized("ACCOUNT_INACTIVE", "Tài khoản đã bị vô hiệu hóa.");
        }

        _rateLimiter.Clear(accountKey);

        if (verifyResult == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);
        }

        var (refreshPlain, refreshEntity) = CreateRefreshToken(user.Id, Guid.NewGuid(), now);
        _uow.RefreshTokens.Add(refreshEntity);
        _audit.Add(user.EmployeeId, "AUTH_LOGIN", "User", user.Id.ToString(), after: new { user.EmployeeId, user.RolesMask });
        await _uow.SaveChangesAsync(ct);

        var userDto = await BuildUserDtoAsync(user, ct);
        var accessToken = GenerateAccessToken(user);
        return new AuthResultWithCookie(
            new LoginResponse(accessToken, _accessTokenMinutes * 60, userDto),
            refreshPlain,
            refreshEntity.ExpiresAt);
    }

    public async Task<AuthResultWithCookie> RefreshAsync(string? refreshTokenPlain, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(refreshTokenPlain))
            throw AppException.Unauthorized("MISSING_REFRESH_TOKEN", "Phiên đăng nhập không hợp lệ.");

        var hash = HashToken(refreshTokenPlain);
        var now = _clock.UtcNow;

        var existing = await _uow.RefreshTokens.Query()
            .Include(r => r.User)
            .ThenInclude(u => u.Employee)
            .FirstOrDefaultAsync(r => r.TokenHash == hash, ct);

        if (existing is null)
            throw AppException.Unauthorized("INVALID_REFRESH_TOKEN", "Phiên đăng nhập không hợp lệ.");

        // Reuse detection: token already revoked or replaced -> revoke entire family!
        if (existing.RevokedAt.HasValue || existing.ReplacedById.HasValue)
        {
            var familyTokens = await _uow.RefreshTokens.Query()
                .Where(r => r.FamilyId == existing.FamilyId && r.RevokedAt == null)
                .ToListAsync(ct);
            foreach (var ft in familyTokens)
            {
                ft.RevokedAt = now;
            }
            existing.User.TokenVersion += 1;
            _audit.Add(existing.User.EmployeeId, "AUTH_REFRESH_REUSE_DETECTED", "User", existing.UserId.ToString(),
                reason: "Refresh token reuse detected; family revoked.");
            await _uow.SaveChangesAsync(ct);
            throw AppException.Unauthorized("REFRESH_TOKEN_REUSE", "Phát hiện sử dụng lại refresh token. Phiên đã bị thu hồi.");
        }

        if (existing.ExpiresAt <= now)
            throw AppException.Unauthorized("REFRESH_TOKEN_EXPIRED", "Phiên đăng nhập đã hết hạn.");

        if (!existing.User.Active || existing.User.Employee.Status != EmployeeStatus.Active)
            throw AppException.Unauthorized("ACCOUNT_INACTIVE", "Tài khoản đã bị vô hiệu hóa.");

        var (newPlain, newToken) = CreateRefreshToken(existing.UserId, existing.FamilyId, now);
        _uow.RefreshTokens.Add(newToken);
        existing.RevokedAt = now;
        existing.ReplacedById = newToken.Id;

        await _uow.SaveChangesAsync(ct);

        var userDto = await BuildUserDtoAsync(existing.User, ct);
        var accessToken = GenerateAccessToken(existing.User);
        return new AuthResultWithCookie(
            new LoginResponse(accessToken, _accessTokenMinutes * 60, userDto),
            newPlain,
            newToken.ExpiresAt);
    }

    public async Task LogoutAsync(string? refreshTokenPlain, Guid? actorEmployeeId, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(refreshTokenPlain)) return;

        var hash = HashToken(refreshTokenPlain);
        var existing = await _uow.RefreshTokens.Query()
            .Include(r => r.User)
            .FirstOrDefaultAsync(r => r.TokenHash == hash, ct);

        if (existing is not null && !existing.RevokedAt.HasValue)
        {
            existing.RevokedAt = _clock.UtcNow;
            _audit.Add(actorEmployeeId ?? existing.User.EmployeeId, "AUTH_LOGOUT", "User", existing.UserId.ToString());
            await _uow.SaveChangesAsync(ct);
        }
    }

    public async Task<AuthUserDto> GetMeAsync(Guid userId, CancellationToken ct)
    {
        var user = await _uow.Users.AsNoTracking()
            .Include(u => u.Employee)
            .FirstOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw AppException.Unauthorized();

        return await BuildUserDtoAsync(user, ct);
    }

    public async Task<AuthResultWithCookie> ChangePasswordAsync(Guid userId, ChangePasswordRequest request, CancellationToken ct)
    {
        ValidatePasswordPolicy(request.NewPassword, "newPassword");

        var user = await _uow.Users.Query()
            .Include(u => u.Employee)
            .FirstOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw AppException.Unauthorized();

        var verify = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, request.OldPassword ?? string.Empty);
        if (verify == PasswordVerificationResult.Failed)
        {
            throw AppException.Validation("oldPassword", "Mật khẩu hiện tại không đóng.");
        }

        if (request.OldPassword == request.NewPassword)
        {
            throw AppException.Validation("newPassword", "Mật khẩu mới phải khác mật khẩu hiện tại.");
        }

        var now = _clock.UtcNow;
        user.PasswordHash = _passwordHasher.HashPassword(user, request.NewPassword);
        user.MustChangePassword = false;
        user.TokenVersion += 1;

        var activeTokens = await _uow.RefreshTokens.Query()
            .Where(r => r.UserId == user.Id && r.RevokedAt == null)
            .ToListAsync(ct);
        foreach (var t in activeTokens)
        {
            t.RevokedAt = now;
        }

        // Issue a fresh session for the current user after revoking all prior sessions
        var (newPlain, newToken) = CreateRefreshToken(user.Id, Guid.NewGuid(), now);
        _uow.RefreshTokens.Add(newToken);
        _audit.Add(user.EmployeeId, "AUTH_CHANGE_PASSWORD", "User", user.Id.ToString());
        await _uow.SaveChangesAsync(ct);

        var userDto = await BuildUserDtoAsync(user, ct);
        var accessToken = GenerateAccessToken(user);
        return new AuthResultWithCookie(
            new LoginResponse(accessToken, _accessTokenMinutes * 60, userDto),
            newPlain,
            newToken.ExpiresAt);
    }

    public static void ValidatePasswordPolicy(string? password, string fieldName)
    {
        if (string.IsNullOrEmpty(password) || password.Length < 12 || password.Length > 128)
        {
            throw AppException.Validation(fieldName, "Mật khẩu phải có từ 12 đến 128 ký tự.");
        }
    }

    private async Task<AuthUserDto> BuildUserDtoAsync(User user, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var empId = user.EmployeeId;

        var isMentor = await _uow.MentorAssignments.Query().AnyAsync(
            m => m.MentorId == empId && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today), ct);

        var isMentee = await _uow.MentorAssignments.Query().AnyAsync(
            m => m.MenteeId == empId && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today), ct);

        var currentLeadRoles = await _uow.ProjectAssignments.Query()
            .Where(p => p.EmployeeId == empId
                 && (p.Role == ProjectRole.PM || p.Role == ProjectRole.TL)
                 && p.StartOn <= today && (p.EndExclusive == null || p.EndExclusive > today))
            .Select(p => p.Role)
            .Distinct()
            .ToListAsync(ct);
        var isPm = currentLeadRoles.Contains(ProjectRole.PM);
        var isTl = currentLeadRoles.Contains(ProjectRole.TL);
        var isPmOrTl = isPm || isTl;

        // Cờ quan hệ nghiệp vụ độc lập (mỗi menu có điều kiện riêng, kể cả quan hệ đã kết thúc).
        var hasProjectHistory = await _uow.ProjectAssignments.Query().AnyAsync(p => p.EmployeeId == empId, ct);
        var hasMentorHistory = await _uow.MentorAssignments.Query().AnyAsync(m => m.MentorId == empId, ct);
        var hasMenteeHistory = await _uow.MentorAssignments.Query().AnyAsync(m => m.MenteeId == empId, ct);

        var pendingTasks = await _uow.AssessmentTasks.Query().CountAsync(
            t => t.EvaluatorId == empId
                 && (t.Status == AssessmentTaskStatus.Pending || t.Status == AssessmentTaskStatus.Draft)
                 && t.Participant.Cycle.Status == CycleStatus.Open, ct);

        var totalTasks = await _uow.AssessmentTasks.Query().CountAsync(
            t => t.EvaluatorId == empId && t.Status != AssessmentTaskStatus.Superseded, ct);

        // "SysAdmin thuần": chỉ có cờ SysAdmin và không có quan hệ nghiệp vụ cá nhân nào.
        // Không dùng bit Employee (luôn bật theo ràng buộc DB CK_Users_RolesMask).
        var isHrbp = user.HasRole(RolesMask.HRBP);
        var isHead = user.HasRole(RolesMask.BUHead);
        var hasPersonalWorkspace = true;
        if (user.HasRole(RolesMask.SysAdmin) && !isHrbp && !isHead
            && !hasProjectHistory && !hasMentorHistory && !hasMenteeHistory && totalTasks == 0)
        {
            hasPersonalWorkspace =
                await _uow.CycleParticipants.Query().AnyAsync(p => p.EmployeeId == empId, ct)
                || await _uow.DevelopmentGoals.Query().AnyAsync(g => g.EmployeeId == empId, ct)
                || await _uow.DevelopmentPlans.Query().AnyAsync(p => p.EmployeeId == empId, ct);
        }

        var caps = new UserCapabilitiesDto(
            IsEmployee: user.HasRole(RolesMask.Employee),
            IsHrbp: isHrbp,
            IsHead: isHead,
            IsSysAdmin: user.HasRole(RolesMask.SysAdmin),
            IsCurrentMentor: isMentor,
            IsCurrentPmOrTl: isPmOrTl,
            PendingTasksCount: pendingTasks,
            TotalTasksCount: totalTasks,
            IsCurrentMentee: isMentee,
            IsCurrentPm: isPm,
            IsCurrentTl: isTl,
            HasProjectHistory: hasProjectHistory,
            HasMentorHistory: hasMentorHistory,
            HasMenteeHistory: hasMenteeHistory,
            HasPersonalWorkspace: hasPersonalWorkspace);

        return new AuthUserDto(
            user.Id,
            user.EmployeeId,
            user.Employee.Code,
            user.Employee.FullName,
            user.Employee.Email,
            user.Employee.Title,
            user.Employee.Grade,
            user.RolesMask,
            user.MustChangePassword,
            caps);
    }

    private string GenerateAccessToken(User user)
    {
        var now = _clock.UtcNow;
        var claims = new List<Claim>
        {
            new("sub", user.Id.ToString()),
            new("emp_id", user.EmployeeId.ToString()),
            new("roles_mask", user.RolesMask.ToString()),
            new("token_ver", user.TokenVersion.ToString()),
            new("email", user.Employee.Email),
            new("jti", Guid.NewGuid().ToString("N"))
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_signingKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _issuer,
            audience: _audience,
            claims: claims,
            notBefore: now,
            expires: now.AddMinutes(_accessTokenMinutes),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private (string Plain, RefreshToken Entity) CreateRefreshToken(Guid userId, Guid familyId, DateTime now)
    {
        var bytes = RandomNumberGenerator.GetBytes(48);
        var plain = Convert.ToBase64String(bytes);
        var entity = new RefreshToken
        {
            UserId = userId,
            FamilyId = familyId,
            TokenHash = HashToken(plain),
            ExpiresAt = now.AddDays(_refreshTokenDays),
            CreatedAt = now
        };
        return (plain, entity);
    }

    public static string HashToken(string plainToken)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(plainToken));
        return Convert.ToHexString(bytes);
    }
}


