using TalentHub.API.Models;

namespace TalentHub.API.DTOs;

public record LoginRequest(string Email, string Password);
public record ChangePasswordRequest(string OldPassword, string NewPassword);

public record UserCapabilitiesDto(
    bool IsEmployee,
    bool IsHrbp,
    bool IsHead,
    bool IsSysAdmin,
    bool IsCurrentMentor,
    bool IsCurrentPmOrTl,
    int PendingTasksCount,
    int TotalTasksCount = 0,
    bool IsCurrentMentee = false,
    bool IsCurrentPm = false,
    bool IsCurrentTl = false,
    bool HasProjectHistory = false,
    bool HasMentorHistory = false,
    bool HasMenteeHistory = false,
    bool HasPersonalWorkspace = true);

public record AuthUserDto(
    Guid UserId,
    Guid EmployeeId,
    string Code,
    string FullName,
    string Email,
    string Title,
    string Grade,
    int RolesMask,
    bool MustChangePassword,
    UserCapabilitiesDto Capabilities);

public record LoginResponse(
    string AccessToken,
    int ExpiresIn,
    AuthUserDto User);

public record AuthResultWithCookie(
    LoginResponse Body,
    string RefreshTokenPlain,
    DateTime RefreshExpiresAt);

