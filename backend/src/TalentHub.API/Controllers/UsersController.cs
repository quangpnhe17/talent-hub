using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/users")]
public class UsersController : ControllerBase
{
    private readonly EmployeeService _service;

    public UsersController(EmployeeService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<UserAccountDto>>> List(
        [FromQuery] string? search,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] string? sort,
        CancellationToken ct)
    {
        return Ok(await _service.ListUsersAsync(search, page, pageSize, ct, sort));
    }

    [HttpPatch("{id:guid}/roles")]
    public async Task<ActionResult<UserAccountDto>> UpdateRoles(Guid id, [FromBody] UpdateUserRolesRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.UpdateUserRolesAsync(id, req, ifMatch, ct));
    }

    [HttpPost("{id:guid}/reset-password")]
    public async Task<ActionResult<UserAccountDto>> ResetPassword(Guid id, [FromBody] ResetPasswordRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ResetPasswordAsync(id, req, ifMatch, ct));
    }
}

