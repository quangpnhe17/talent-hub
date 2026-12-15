using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1")]
public class ProjectsController : ControllerBase
{
    private readonly ProjectService _service;

    public ProjectsController(ProjectService service)
    {
        _service = service;
    }

    [HttpGet("projects")]
    public async Task<ActionResult<PagedResult<ProjectDto>>> List(
        [FromQuery] string? search,
        [FromQuery] ProjectStatus? status,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] ProjectType? type,
        [FromQuery] bool? endingSoon,
        [FromQuery] string? sort,
        CancellationToken ct)
    {
        return Ok(await _service.ListAsync(search, status, page, pageSize, ct, type, endingSoon, sort));
    }

    [HttpGet("projects/{id:guid}")]
    public async Task<ActionResult<ProjectDetailDto>> GetById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.Project.RowVersion}\"";
        return Ok(dto);
    }

    [HttpPost("projects")]
    public async Task<ActionResult<ProjectDto>> Create([FromBody] CreateProjectRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateAsync(req, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPatch("projects/{id:guid}")]
    public async Task<ActionResult<ProjectDto>> Update(Guid id, [FromBody] UpdateProjectRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.UpdateAsync(id, req, ifMatch, ct));
    }

    [HttpPost("projects/{id:guid}/close")]
    public async Task<ActionResult<ProjectDto>> Close(Guid id, [FromBody] CloseProjectRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.CloseAsync(id, req, ifMatch, ct));
    }

    [HttpGet("projects/{id:guid}/assignments")]
    public async Task<ActionResult<IReadOnlyList<ProjectAssignmentDto>>> ListAssignments(Guid id, CancellationToken ct)
    {
        return Ok(await _service.ListAssignmentsAsync(id, ct));
    }

    [HttpPost("projects/{id:guid}/assignments")]
    public async Task<ActionResult<ProjectAssignmentDto>> AddAssignment(Guid id, [FromBody] CreateProjectAssignmentRequest req, CancellationToken ct)
    {
        var dto = await _service.AddAssignmentAsync(id, req, ct);
        return Created($"/api/v1/projects/{id}/assignments/{dto.Id}", dto);
    }

    [HttpPost("projects/{id:guid}/assignments/replace-role")]
    public async Task<ActionResult<ProjectAssignmentDto>> ReplaceRole(Guid id, [FromBody] ReplaceProjectRoleRequest req, CancellationToken ct)
    {
        return Ok(await _service.ReplaceRoleAsync(id, req, ct));
    }

    [HttpPost("project-assignments/{id:guid}/end")]
    public async Task<ActionResult<ProjectAssignmentDto>> EndAssignment(Guid id, [FromBody] EndProjectAssignmentRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.EndAssignmentAsync(id, req, ifMatch, ct));
    }

    [HttpPost("project-assignments/{id:guid}/change")]
    public async Task<ActionResult<ProjectAssignmentDto>> ChangeAssignment(Guid id, [FromBody] ChangeProjectAssignmentRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ChangeAssignmentAsync(id, req, ifMatch, ct));
    }

    [HttpPost("projects/{id:guid}/assignments/batch-transition")]
    public async Task<ActionResult<BatchTransitionResultDto>> BatchTransition(Guid id, [FromBody] BatchTransitionAssignmentsRequest req, CancellationToken ct)
    {
        return Ok(await _service.BatchTransitionAssignmentsAsync(id, req, ct));
    }

    [HttpPost("projects/{id:guid}/head-assignments")]
    public async Task<ActionResult<ProjectHeadAssignmentDto>> AddHeadAssignment(Guid id, [FromBody] CreateProjectHeadAssignmentRequest req, CancellationToken ct)
    {
        var dto = await _service.AddHeadAssignmentAsync(id, req, ct);
        return Created($"/api/v1/projects/{id}/head-assignments/{dto.Id}", dto);
    }

    [HttpPost("projects/{id:guid}/head-assignments/replace")]
    public async Task<ActionResult<ProjectHeadAssignmentDto>> ReplaceHeadAssignment(Guid id, [FromBody] ReplaceProjectHeadRequest req, CancellationToken ct)
    {
        return Ok(await _service.ReplaceHeadAssignmentAsync(id, req, ct));
    }

    [HttpGet("employees/{employeeId:guid}/allocation-summary")]
    public async Task<ActionResult<EmployeeAllocationSummaryDto>> GetEmployeeAllocationSummary(Guid employeeId, CancellationToken ct)
    {
        return Ok(await _service.GetEmployeeAllocationSummaryAsync(employeeId, ct));
    }

    [HttpPost("project-assignments/resolve-conflicts")]
    public async Task<ActionResult<IReadOnlyList<ProjectAssignmentDto>>> ResolveAllocationConflicts([FromBody] ResolveAllocationConflictsRequest req, CancellationToken ct)
    {
        return Ok(await _service.ResolveAllocationConflictsAsync(req, ct));
    }
}

