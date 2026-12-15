using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

/// <summary>Danh sách Mentor — bước 1 trước khi phân công Mentee.</summary>
[ApiController]
[Authorize]
[Route("api/v1/mentors")]
public class MentorsController : ControllerBase
{
    private readonly MentorProfileService _service;

    public MentorsController(MentorProfileService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<MentorProfileDto>>> List(
        [FromQuery] bool? activeOnly,
        [FromQuery] MentorFocusArea? focusArea,
        [FromQuery] string? search,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken ct)
        => Ok(await _service.ListAsync(activeOnly, focusArea, search, page, pageSize, ct));

    /// <summary>Ai đang được ai hướng dẫn, ai chưa có Mentor.</summary>
    [HttpGet("coverage")]
    public async Task<ActionResult<MentorCoverageDto>> Coverage(
        [FromQuery] bool? withoutMentorOnly,
        [FromQuery] string? search,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken ct)
        => Ok(await _service.CoverageAsync(withoutMentorOnly, search, page, pageSize, ct));

    [HttpPost]
    public async Task<ActionResult<MentorProfileDto>> Create([FromBody] CreateMentorProfileRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateAsync(req, ct);
        return StatusCode(StatusCodes.Status201Created, dto);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<MentorProfileDto>> Update(Guid id, [FromBody] UpdateMentorProfileRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.UpdateAsync(id, req, ifMatch, ct));
    }
}
