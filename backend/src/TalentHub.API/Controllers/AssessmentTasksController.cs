using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/assessment-tasks")]
public class AssessmentTasksController : ControllerBase
{
    private readonly CycleService _service;

    public AssessmentTasksController(CycleService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<AssessmentTaskDto>>> List(
        [FromQuery] bool? mine,
        [FromQuery] Guid? cycleId,
        [FromQuery] AssessmentSource? source,
        [FromQuery] AssessmentTaskStatus? status,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken ct)
    {
        return Ok(await _service.ListTasksAsync(mine, cycleId, source, status, page, pageSize, ct));
    }

    [HttpGet("my-grouped")]
    public async Task<ActionResult<IReadOnlyList<GroupedMyTaskParticipantDto>>> ListMyGrouped(
        [FromQuery] Guid? cycleId,
        [FromQuery] AssessmentSource? source,
        [FromQuery] AssessmentTaskStatus? status,
        CancellationToken ct)
    {
        return Ok(await _service.ListMyGroupedTasksAsync(cycleId, source, status, ct));
    }

    [HttpGet("my-cycles")]
    public async Task<ActionResult<IReadOnlyList<CycleDto>>> ListMyCycles(CancellationToken ct)
    {
        return Ok(await _service.ListCyclePeriodsAsync(ct));
    }

    [HttpGet("by-participant/{participantId:guid}")]
    public async Task<ActionResult<ParticipantTasksBundleDto>> GetByParticipant(Guid participantId, CancellationToken ct)
    {
        return Ok(await _service.GetMyTasksByParticipantAsync(participantId, ct));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<AssessmentTaskDetailDto>> GetById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetTaskByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.Task.RowVersion}\"";
        return Ok(dto);
    }

    [HttpPut("{id:guid}/response")]
    public async Task<ActionResult<AssessmentTaskDetailDto>> SaveResponse(Guid id, [FromBody] SaveTaskResponseRequest req, CancellationToken ct)
    {
        return Ok(await _service.SaveTaskDraftAsync(id, req, ct));
    }

    [HttpPost("{id:guid}/submit")]
    public async Task<ActionResult<AssessmentTaskDto>> Submit(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.SubmitTaskAsync(id, ifMatch, ct));
    }

    [HttpPost("{id:guid}/replace")]
    public async Task<ActionResult<AssessmentTaskDto>> ReplaceEvaluator(Guid id, [FromBody] ReplaceTaskEvaluatorRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ReplaceTaskEvaluatorAsync(id, req, ifMatch, ct));
    }

    [HttpPost("{id:guid}/waive")]
    public async Task<ActionResult<AssessmentTaskDto>> Waive(Guid id, [FromBody] WaiveTaskRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.WaiveTaskAsync(id, req, ifMatch, ct));
    }
}

