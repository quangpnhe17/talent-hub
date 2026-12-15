using System.Security.Claims;
using TalentHub.API.Services;
using TalentHub.API.Models;

namespace TalentHub.API.Services;

public class HttpCurrentUser : ICurrentUser
{
    private readonly IHttpContextAccessor _accessor;

    public HttpCurrentUser(IHttpContextAccessor accessor)
    {
        _accessor = accessor;
    }

    private ClaimsPrincipal? Principal => _accessor.HttpContext?.User;

    public bool IsAuthenticated => Principal?.Identity?.IsAuthenticated == true;

    public Guid UserId => TryGetGuid("sub") ?? TryGetGuid(ClaimTypes.NameIdentifier) ?? Guid.Empty;

    public Guid EmployeeId => TryGetGuid("emp_id") ?? Guid.Empty;

    public int RolesMask => int.TryParse(Principal?.FindFirst("roles_mask")?.Value, out var m) ? m : 0;

    public string CorrelationId =>
        _accessor.HttpContext?.Items["CorrelationId"]?.ToString()
        ?? _accessor.HttpContext?.TraceIdentifier
        ?? Guid.NewGuid().ToString("N");

    public bool IsHrbp => (RolesMask & (int)RolesMaskEnum.HRBP) == (int)RolesMaskEnum.HRBP;
    public bool IsHead => (RolesMask & (int)RolesMaskEnum.BUHead) == (int)RolesMaskEnum.BUHead;
    public bool IsSysAdmin => (RolesMask & (int)RolesMaskEnum.SysAdmin) == (int)RolesMaskEnum.SysAdmin;
    public bool IsEmployee => (RolesMask & (int)RolesMaskEnum.Employee) == (int)RolesMaskEnum.Employee;

    private Guid? TryGetGuid(string claimType)
        => Guid.TryParse(Principal?.FindFirst(claimType)?.Value, out var g) ? g : null;
}

file enum RolesMaskEnum
{
    Employee = 1,
    HRBP = 2,
    BUHead = 4,
    SysAdmin = 8
}


