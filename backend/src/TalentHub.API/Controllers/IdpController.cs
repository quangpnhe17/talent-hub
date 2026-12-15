using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1")]
public class IdpController : ControllerBase
{
    private readonly IdpService _service;

    public IdpController(IdpService service)
    {
        _service = service;
    }

    [HttpGet("development-plans/eligible-results")]
    public async Task<ActionResult<IReadOnlyList<EligibleIdpResultDto>>> EligibleResults(CancellationToken ct)
    {
        return Ok(await _service.GetEligibleResultsForMentorAsync(ct));
    }

    [HttpGet("development-plans")]
    public async Task<ActionResult<PagedResult<DevelopmentPlanDto>>> List(
        [FromQuery] DevelopmentPlanStatus? status,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken ct)
    {
        return Ok(await _service.ListAsync(status, page, pageSize, ct));
    }

    [HttpGet("development-plans/{id:guid}")]
    public async Task<ActionResult<DevelopmentPlanDto>> GetById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.RowVersion}\"";
        return Ok(dto);
    }

    [HttpPost("results/{resultId:guid}/development-plan")]
    public async Task<ActionResult<DevelopmentPlanDto>> Create(Guid resultId, [FromBody] CreateDevelopmentPlanRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateFromResultAsync(resultId, req, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPatch("development-plans/{id:guid}")]
    public async Task<ActionResult<DevelopmentPlanDto>> Update(Guid id, [FromBody] UpdateDevelopmentPlanRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.UpdateDraftAsync(id, req, ifMatch, ct));
    }

    [HttpPost("development-plans/{id:guid}/activate")]
    public async Task<ActionResult<DevelopmentPlanDto>> Activate(Guid id, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ActivateAsync(id, ifMatch, ct));
    }

    [HttpPost("development-plans/{id:guid}/cancel")]
    public async Task<ActionResult<DevelopmentPlanDto>> Cancel(Guid id, [FromBody] CancelPlanRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.CancelDraftAsync(id, req, ifMatch, ct));
    }

    [HttpPost("development-plans/{id:guid}/replacement-items")]
    public async Task<ActionResult<DevelopmentPlanDto>> AddReplacementItem(Guid id, [FromBody] AddReplacementItemRequest req, CancellationToken ct)
    {
        return Ok(await _service.AddReplacementItemAsync(id, req, ct));
    }

    [HttpPost("development-plans/{id:guid}/replacement-items/{itemId:guid}/confirm")]
    public async Task<ActionResult<DevelopmentPlanDto>> ConfirmReplacementItem(Guid id, Guid itemId, CancellationToken ct)
    {
        return Ok(await _service.ConfirmReplacementItemAsync(id, itemId, ct));
    }
}

