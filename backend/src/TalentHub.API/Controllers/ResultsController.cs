using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1")]
public class ResultsController : ControllerBase
{
    private readonly ResultService _service;

    public ResultsController(ResultService service)
    {
        _service = service;
    }

    [HttpGet("cycles/{cycleId:guid}/results")]
    public async Task<ActionResult<IReadOnlyList<ResultSummaryDto>>> ListCycleResults(
        Guid cycleId,
        [FromQuery] string? grade,
        [FromQuery] Guid? projectId,
        [FromQuery] AssessmentResultStatus? status,
        [FromQuery] int? box,
        CancellationToken ct)
    {
        return Ok(await _service.ListCycleResultsAsync(cycleId, grade, projectId, status, box, ct));
    }

    [HttpGet("cycles/{cycleId:guid}/nine-box")]
    public async Task<ActionResult<NineBoxDto>> GetNineBox(
        Guid cycleId,
        [FromQuery] Guid? projectId,
        [FromQuery] string? grade,
        CancellationToken ct)
    {
        return Ok(await _service.GetNineBoxAsync(cycleId, projectId, grade, ct));
    }

    [HttpPost("cycles/{cycleId:guid}/approve")]
    public async Task<ActionResult<CycleDto>> ApproveCycle(Guid cycleId, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ApproveCycleAsync(cycleId, ifMatch, ct));
    }

    [HttpPost("cycles/{cycleId:guid}/publish")]
    public async Task<ActionResult<CycleDto>> PublishCycle(Guid cycleId, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.PublishCycleAsync(cycleId, ifMatch, ct));
    }

    [HttpPost("cycles/{cycleId:guid}/close")]
    public async Task<ActionResult<CycleDto>> CloseCycle(Guid cycleId, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.CloseCycleAsync(cycleId, ifMatch, ct));
    }

    [HttpGet("results/{id:guid}")]
    public async Task<ActionResult<ResultDetailDto>> GetResultById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetResultByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.Result.RowVersion}\"";
        return Ok(dto);
    }

    [HttpGet("results/{id:guid}/calibrations")]
    public async Task<ActionResult<IReadOnlyList<CalibrationLogDto>>> GetCalibrations(Guid id, CancellationToken ct)
    {
        return Ok(await _service.GetCalibrationsAsync(id, ct));
    }

    [HttpPost("results/{id:guid}/calibrate")]
    public async Task<ActionResult<ResultSummaryDto>> Calibrate(Guid id, [FromBody] CalibrateResultRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.CalibrateAsync(id, req, ifMatch, ct));
    }

    [HttpPost("results/{id:guid}/review")]
    public async Task<ActionResult<ResultSummaryDto>> Review(Guid id, [FromBody] ReviewResultRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ReviewAsync(id, req, ifMatch, ct));
    }

    [HttpPost("results/{id:guid}/approve")]
    public async Task<ActionResult<ResultSummaryDto>> ApproveResult(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ApproveResultAsync(id, ifMatch, ct));
    }

    [HttpGet("me/results")]
    public async Task<ActionResult<IReadOnlyList<MyResultDto>>> GetMyResults(CancellationToken ct)
    {
        return Ok(await _service.GetMyPublishedResultsAsync(ct));
    }

    [HttpGet("me/results/{id:guid}")]
    public async Task<ActionResult<MyResultDto>> GetMyResultById(Guid id, CancellationToken ct)
    {
        return Ok(await _service.GetMyPublishedResultByIdAsync(id, ct));
    }
}

