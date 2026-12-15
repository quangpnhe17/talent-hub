using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Services;

namespace TalentHub.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1")]
public class ReportsController : ControllerBase
{
    private readonly ReportingService _service;

    public ReportsController(ReportingService service)
    {
        _service = service;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardDto>> Dashboard([FromQuery] Guid? cycleId, CancellationToken ct)
    {
        return Ok(await _service.GetDashboardAsync(cycleId, ct));
    }

    [HttpGet("me/history")]
    public async Task<ActionResult<IReadOnlyList<HistoryPointDto>>> MyHistory(CancellationToken ct)
    {
        return Ok(await _service.GetMyHistoryAsync(ct));
    }

    [HttpGet("reports/development")]
    public async Task<ActionResult<DevelopmentOverviewDto>> DevelopmentOverview([FromQuery] Guid? cycleId, CancellationToken ct)
    {
        return Ok(await _service.GetDevelopmentOverviewAsync(cycleId, ct));
    }

    [HttpGet("reports/talent")]
    public async Task<ActionResult<TalentReportDto>> TalentReport(
        [FromQuery] Guid cycleId,
        [FromQuery] string? grade,
        [FromQuery] Guid? projectId,
        CancellationToken ct)
    {
        return Ok(await _service.GetTalentReportAsync(cycleId, grade, projectId, ct));
    }

    [HttpGet("audit-logs")]
    public async Task<ActionResult<PagedResult<AuditLogDto>>> AuditLogs(
        [FromQuery] string? search,
        [FromQuery] string? entityType,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        [FromQuery] string? sort,
        CancellationToken ct)
    {
        return Ok(await _service.ListAuditLogsAsync(search, entityType, page, pageSize, ct, sort));
    }
}

