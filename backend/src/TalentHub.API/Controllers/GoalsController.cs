using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1")]
public class GoalsController : ControllerBase
{
    private readonly GoalService _service;

    public GoalsController(GoalService service)
    {
        _service = service;
    }

    [HttpGet("goals")]
    public async Task<ActionResult<PagedResult<GoalDto>>> List(
        [FromQuery] Guid? employeeId,
        [FromQuery] GoalStatus? status,
        [FromQuery] bool? overdueOnly,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken ct)
    {
        return Ok(await _service.ListAsync(employeeId, status, overdueOnly, page, pageSize, ct));
    }

    [HttpGet("goals/{id:guid}")]
    public async Task<ActionResult<GoalDetailDto>> GetById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.Goal.RowVersion}\"";
        return Ok(dto);
    }

    [HttpPost("goals")]
    public async Task<ActionResult<GoalDto>> Create([FromBody] CreateGoalRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateAsync(req, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPatch("goals/{id:guid}")]
    public async Task<ActionResult<GoalDto>> UpdateDraft(Guid id, [FromBody] UpdateGoalRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.UpdateDraftAsync(id, req, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/submit")]
    public async Task<ActionResult<GoalDto>> Submit(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.SubmitAsync(id, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/confirm")]
    public async Task<ActionResult<GoalDto>> Confirm(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ConfirmAsync(id, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/return")]
    public async Task<ActionResult<GoalDto>> Return(Guid id, [FromBody] GoalReasonRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ReturnAsync(id, req, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/updates")]
    public async Task<ActionResult<GoalDto>> AddUpdate(Guid id, [FromBody] AddGoalUpdateRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.AddUpdateAsync(id, req, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/evidences")]
    [Consumes("application/json")]
    public async Task<ActionResult<EvidenceDto>> AddJsonEvidence(Guid id, [FromBody] AddTextOrLinkEvidenceRequest req, CancellationToken ct)
    {
        var dto = await _service.AddTextOrLinkEvidenceAsync(id, req, ct);
        return Created($"/api/v1/evidences/{dto.Id}", dto);
    }

    [HttpPost("goals/{id:guid}/evidences/upload")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<ActionResult<EvidenceDto>> UploadFileEvidence(Guid id, IFormFile file, CancellationToken ct)
    {
        if (file is null)
            throw AppException.Validation("file", "Vui lòng chọn tệp tải lên.");

        await using var stream = file.OpenReadStream();
        var dto = await _service.AddFileEvidenceAsync(id, stream, file.FileName, file.Length, ct);
        return Created($"/api/v1/evidences/{dto.Id}/download", dto);
    }

    [HttpGet("evidences/{id:guid}/download")]
    public async Task<IActionResult> DownloadEvidence(Guid id, CancellationToken ct)
    {
        var file = await _service.DownloadEvidenceAsync(id, ct);
        return File(file.Content, file.ContentType, file.FileName);
    }

    [HttpPost("goals/{id:guid}/request-review")]
    public async Task<ActionResult<GoalDto>> RequestReview(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.RequestReviewAsync(id, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/complete")]
    public async Task<ActionResult<GoalDto>> Complete(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.CompleteAsync(id, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/request-changes")]
    public async Task<ActionResult<GoalDto>> RequestChanges(Guid id, [FromBody] GoalReasonRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.RequestChangesAsync(id, req, ifMatch, ct));
    }

    [HttpPost("goals/{id:guid}/cancel")]
    public async Task<ActionResult<GoalDto>> Cancel(Guid id, [FromBody] GoalReasonRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.CancelAsync(id, req, ifMatch, ct));
    }

    [HttpPost("feedbacks")]
    public async Task<ActionResult<FeedbackDto>> CreateFeedback([FromBody] CreateFeedbackRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateFeedbackAsync(req, ct);
        return Created($"/api/v1/feedbacks/{dto.Id}", dto);
    }
}

