namespace TalentHub.API.Models;

public class User : MutableEntity
{
    public Guid EmployeeId { get; set; }
    public string PasswordHash { get; set; } = string.Empty;
    public int RolesMask { get; set; } = (int)Models.RolesMask.Employee;
    public bool Active { get; set; } = true;
    public int TokenVersion { get; set; } = 1;
    public bool MustChangePassword { get; set; }

    public Employee Employee { get; set; } = null!;
    public ICollection<RefreshToken> RefreshTokens { get; set; } = [];

    public bool HasRole(Models.RolesMask role) => (RolesMask & (int)role) == (int)role;
}
