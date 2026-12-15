using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/cycles")]
public class CyclesController : ControllerBase
{
    private readonly CycleService _service;

    public CyclesController(CycleService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<CycleDto>>> List(
        [FromQuery] CycleStatus? status,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] bool? includeProgress,
        [FromQuery] string? sort,
        CancellationToken ct)
    {
        return Ok(await _service.ListCyclesAsync(status, page, pageSize, ct, includeProgress == true, sort));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CycleDetailDto>> GetById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetCycleByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.Cycle.RowVersion}\"";
        return Ok(dto);
    }

    [HttpPost]
    public async Task<ActionResult<CycleDto>> Create([FromBody] CreateCycleRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateCycleAsync(req, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPatch("{id:guid}")]
    public async Task<ActionResult<CycleDto>> Update(Guid id, [FromBody] UpdateCycleRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.UpdateCycleAsync(id, req, ifMatch, ct));
    }

    [HttpPut("{id:guid}/templates/{templateId:guid}")]
    public async Task<ActionResult<TemplateDto>> UpdateTemplate(Guid id, Guid templateId, [FromBody] UpdateTemplateRequest req, CancellationToken ct)
    {
        return Ok(await _service.UpdateTemplateAsync(id, templateId, req, ct));
    }

    [HttpPost("{id:guid}/participants")]
    public async Task<ActionResult<IReadOnlyList<ParticipantDto>>> AddParticipants(Guid id, [FromBody] AddParticipantsRequest req, CancellationToken ct)
    {
        return Ok(await _service.AddParticipantsAsync(id, req, ct));
    }

    [HttpDelete("{id:guid}/participants/{participantId:guid}")]
    public async Task<IActionResult> RemoveParticipant(Guid id, Guid participantId, CancellationToken ct)
    {
        await _service.RemoveParticipantAsync(id, participantId, ct);
        return NoContent();
    }

    [HttpPost("{id:guid}/participants/{participantId:guid}/exclude")]
    public async Task<ActionResult<ParticipantDto>> ExcludeParticipant(Guid id, Guid participantId, [FromBody] ExcludeParticipantRequest req, CancellationToken ct)
    {
        return Ok(await _service.ExcludeParticipantAsync(id, participantId, req, ct));
    }

    [HttpGet("{id:guid}/preview")]
    public async Task<ActionResult<CyclePreviewDto>> Preview(Guid id, CancellationToken ct)
    {
        return Ok(await _service.PreviewCycleAsync(id, ct));
    }

    [HttpPost("{id:guid}/open")]
    public async Task<ActionResult<CycleDto>> Open(Guid id, [FromBody] OpenCycleRequest? req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        var idemKey = Request.Headers["Idempotency-Key"].FirstOrDefault() ?? req?.IdempotencyKey;
        return Ok(await _service.OpenCycleAsync(id, idemKey, ifMatch, ct));
    }

    [HttpPost("{id:guid}/cancel")]
    public async Task<ActionResult<CycleDto>> Cancel(Guid id, [FromBody] CancelCycleRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.CancelCycleAsync(id, req, ifMatch, ct));
    }

    [HttpGet("{id:guid}/progress")]
    public async Task<ActionResult<CycleProgressDto>> Progress(Guid id, CancellationToken ct)
    {
        return Ok(await _service.GetProgressAsync(id, ct));
    }

    [HttpPost("{id:guid}/start-review")]
    public async Task<ActionResult<CycleDto>> StartReview(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.StartReviewAsync(id, ifMatch, ct));
    }
}

