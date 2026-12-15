using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/employees")]
public class EmployeesController : ControllerBase
{
    private readonly EmployeeService _service;

    public EmployeesController(EmployeeService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<EmployeeDto>>> List(
        [FromQuery] string? search,
        [FromQuery] EmployeeStatus? status,
        [FromQuery] string? grade,
        [FromQuery] string? sort,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken ct)
    {
        return Ok(await _service.ListAsync(search, status, grade, sort, page, pageSize, ct));
    }

    [HttpGet("directory")]
    public async Task<ActionResult<PagedResult<HeadEmployeeRowDto>>> Directory(
        [FromQuery] string? search,
        [FromQuery] EmployeeStatus? status,
        [FromQuery] string? grade,
        [FromQuery] Guid? projectId,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] string? sort,
        CancellationToken ct)
    {
        return Ok(await _service.ListHeadDirectoryAsync(search, status, grade, projectId, page, pageSize, ct, sort));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<EmployeeDetailDto>> GetById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.Employee.RowVersion}\"";
        return Ok(dto);
    }

    [HttpGet("{id:guid}/tracking")]
    public async Task<ActionResult<EmployeeTrackingDto>> GetTracking(Guid id, [FromQuery] Guid? cycleId, CancellationToken ct)
    {
        return Ok(await _service.GetTrackingAsync(id, cycleId, ct));
    }

    [HttpPost]
    public async Task<ActionResult<EmployeeDto>> Create([FromBody] CreateEmployeeRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateAsync(req, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPatch("{id:guid}")]
    public async Task<ActionResult<EmployeeDto>> Update(Guid id, [FromBody] UpdateEmployeeRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        var dto = await _service.UpdateAsync(id, req, ifMatch, ct);
        return Ok(dto);
    }

    [HttpPost("{id:guid}/deactivate")]
    public async Task<ActionResult<EmployeeDto>> Deactivate(Guid id, [FromBody] EmployeeStatusActionRequest? req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        var dto = await _service.DeactivateAsync(id, req ?? new EmployeeStatusActionRequest(null), ifMatch, ct);
        return Ok(dto);
    }

    [HttpPost("{id:guid}/activate")]
    public async Task<ActionResult<EmployeeDto>> Activate(Guid id, [FromBody] EmployeeStatusActionRequest? req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        var dto = await _service.ActivateAsync(id, req ?? new EmployeeStatusActionRequest(null), ifMatch, ct);
        return Ok(dto);
    }

    [HttpPost("{id:guid}/account")]
    public async Task<ActionResult<UserAccountDto>> CreateAccount(Guid id, [FromBody] CreateAccountRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateAccountAsync(id, req, ct);
        return Created($"/api/v1/users/{dto.Id}", dto);
    }
}

