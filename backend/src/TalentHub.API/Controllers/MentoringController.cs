using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/mentor-assignments")]
public class MentoringController : ControllerBase
{
    private readonly MentoringService _service;

    public MentoringController(MentoringService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<ActionResult<PagedResult<MentorAssignmentDto>>> List(
        [FromQuery] bool? activeOnly,
        [FromQuery] Guid? mentorId,
        [FromQuery] Guid? menteeId,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken ct)
    {
        return Ok(await _service.ListAsync(activeOnly, mentorId, menteeId, page, pageSize, ct));
    }

    /// <summary>Nhân sự đang được người đăng nhập trực tiếp hướng dẫn (phạm vi theo quan hệ Mentor–Mentee).</summary>
    [HttpGet("my-mentees")]
    public async Task<ActionResult<IReadOnlyList<MyMenteeRowDto>>> MyMentees(CancellationToken ct)
        => Ok(await _service.MyMenteesAsync(ct));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<MentorAssignmentDetailDto>> GetById(Guid id, CancellationToken ct)
    {
        var dto = await _service.GetByIdAsync(id, ct);
        Response.Headers.ETag = $"\"{dto.Assignment.RowVersion}\"";
        return Ok(dto);
    }

    [HttpPost]
    public async Task<ActionResult<MentorAssignmentDto>> Create([FromBody] CreateMentorAssignmentRequest req, CancellationToken ct)
    {
        var dto = await _service.CreateAsync(req, ct);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
    }

    [HttpPost("{id:guid}/replace")]
    public async Task<ActionResult<MentorAssignmentDto>> Replace(Guid id, [FromBody] ReplaceMentorRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.ReplaceAsync(id, req, ifMatch, ct));
    }

    [HttpPost("{id:guid}/end")]
    public async Task<ActionResult<MentorAssignmentDto>> End(Guid id, [FromBody] EndMentorAssignmentRequest req, CancellationToken ct)
    {
        var ifMatch = Request.Headers.IfMatch.FirstOrDefault();
        return Ok(await _service.EndAsync(id, req, ifMatch, ct));
    }
}

