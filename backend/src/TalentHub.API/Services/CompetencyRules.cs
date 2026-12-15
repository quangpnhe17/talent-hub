using TalentHub.API.DTOs;
using TalentHub.API.Models;

namespace TalentHub.API.Services;

/// <summary>
/// Mục tiêu phát triển phải nói rõ năng lực gì (nghiệp vụ / công nghệ / kỹ năng kỹ thuật / quản lý / kỹ năng mềm)
/// và nâng từ mức nào lên mức nào — không phải một task được giao.
/// </summary>
public static class CompetencyRules
{
    public const int MaxNameLength = 150;

    public static string Validate(CompetencyType type, string? name, ProficiencyLevel current, ProficiencyLevel target, string fieldPrefix = "")
    {
        if (!Enum.IsDefined(type))
            throw AppException.Validation(fieldPrefix + "competencyType", "Loại năng lực không hợp lệ.");
        if (string.IsNullOrWhiteSpace(name))
            throw AppException.Validation(fieldPrefix + "competency",
                "Vui lòng nêu năng lực cần phát triển (VD: nghiệp vụ thanh toán, Playwright, quản lý rủi ro...).");
        var trimmed = name.Trim();
        if (trimmed.Length > MaxNameLength)
            throw AppException.Validation(fieldPrefix + "competency", $"Tên năng lực tối đa {MaxNameLength} ký tự.");
        if (!Enum.IsDefined(current) || !Enum.IsDefined(target))
            throw AppException.Validation(fieldPrefix + "targetLevel", "Mức năng lực không hợp lệ.");
        if (target <= current)
            throw AppException.Validation(fieldPrefix + "targetLevel", "Mức mục tiêu phải cao hơn mức hiện tại.");
        return trimmed;
    }
}
