using Microsoft.EntityFrameworkCore;
using TalentHub.API.DTOs;
using TalentHub.API.Models;
using TalentHub.API.Repositories;

namespace TalentHub.API.Services;

public class GoalService
{
    public const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10 MB

    private readonly IUnitOfWork _uow;
    private readonly IClock _clock;
    private readonly ICurrentUser _currentUser;
    private readonly IFileStorage _storage;
    private readonly IAuditService _audit;

    public GoalService(
        IUnitOfWork uow,
        IClock clock,
        ICurrentUser currentUser,
        IFileStorage storage,
        IAuditService audit)
    {
        _uow = uow;
        _clock = clock;
        _currentUser = currentUser;
        _storage = storage;
        _audit = audit;
    }

    public async Task<PagedResult<GoalDto>> ListAsync(
        Guid? employeeId,
        GoalStatus? status,
        bool? overdueOnly,
        int? page,
        int? pageSize,
        CancellationToken ct)
    {
        var (p, ps) = PaginationHelper.Normalize(page, pageSize);
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var query = _uow.DevelopmentGoals.AsNoTracking()
            .Include(g => g.Employee)
            .Include(g => g.CreatedBy)
            .AsQueryable();

        if (!_currentUser.IsHrbp && !_currentUser.IsHead)
        {
            var currentMenteeIds = await _uow.MentorAssignments.AsNoTracking()
                .Where(m => m.MentorId == me && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today))
                .Select(m => m.MenteeId)
                .ToListAsync(ct);

            query = query.Where(g => g.EmployeeId == me || currentMenteeIds.Contains(g.EmployeeId));
        }

        if (employeeId.HasValue)
            query = query.Where(g => g.EmployeeId == employeeId.Value);

        if (status.HasValue)
            query = query.Where(g => g.Status == status.Value);

        if (overdueOnly == true)
            query = query.Where(g => g.DueOn < today && g.Status != GoalStatus.Completed && g.Status != GoalStatus.Cancelled);

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(g => g.UpdatedAt)
            .Skip((p - 1) * ps)
            .Take(ps)
            .ToListAsync(ct);

        return new PagedResult<GoalDto>(items.Select(g => MapGoal(g, today)).ToList(), p, ps, total);
    }

    public async Task<GoalDetailDto> GetByIdAsync(Guid id, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var goal = await _uow.DevelopmentGoals.AsNoTracking()
            .Include(g => g.Employee)
            .Include(g => g.CreatedBy)
            .Include(g => g.Updates).ThenInclude(u => u.Author)
            .Include(g => g.Evidences).ThenInclude(e => e.Author)
            .FirstOrDefaultAsync(g => g.Id == id, ct)
            ?? throw AppException.NotFound("GOAL_NOT_FOUND", "Không tìm thấy mục tiêu phát triển.");

        var currentMentor = await GetActiveMentorAssignmentAsync(goal.EmployeeId, today, ct);
        var isOwner = goal.EmployeeId == _currentUser.EmployeeId;
        var isCurrentMentor = currentMentor?.MentorId == _currentUser.EmployeeId;

        if (!isOwner && !isCurrentMentor && !_currentUser.IsHrbp && !_currentUser.IsHead)
            throw AppException.Forbidden();

        // HRBP cannot view private feedback content
        var canViewFeedbacks = isOwner || isCurrentMentor || _currentUser.IsHead;
        List<FeedbackDto> feedbacks = [];
        if (canViewFeedbacks)
        {
            feedbacks = await _uow.Feedbacks.AsNoTracking()
                .Include(f => f.Author)
                .Where(f => f.GoalId == id)
                .OrderByDescending(f => f.CreatedAt)
                .Select(f => new FeedbackDto(f.Id, f.GoalId, f.MentorAssignmentId, f.AuthorId, f.Author.FullName, f.Content, f.CreatedAt))
                .ToListAsync(ct);
        }

        return new GoalDetailDto(
            MapGoal(goal, today),
            goal.Updates.OrderByDescending(u => u.CreatedAt)
                .Select(u => new GoalUpdateDto(u.Id, u.AuthorId, u.Author.FullName, u.Progress, u.Note, u.CreatedAt)).ToList(),
            goal.Evidences.OrderByDescending(e => e.CreatedAt)
                .Select(e => new EvidenceDto(e.Id, e.AuthorId, e.Author.FullName, e.Kind, e.Content, e.FileName, e.ContentType, e.Size, e.CreatedAt)).ToList(),
            feedbacks,
            canViewFeedbacks,
            isOwner,
            isCurrentMentor,
            currentMentor is not null);
    }

    public async Task<GoalDto> CreateAsync(CreateGoalRequest req, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var emp = await _uow.Employees.Query().FirstOrDefaultAsync(e => e.Id == req.EmployeeId, ct)
            ?? throw AppException.NotFound("EMPLOYEE_NOT_FOUND", "Không tìm thấy nhân sự.");

        if (emp.Status != EmployeeStatus.Active)
            throw AppException.Conflict("EMPLOYEE_INACTIVE", "Nhân sự không ở trạng thái hoạt động.");

        var isOwner = req.EmployeeId == me;
        var isCurrentMentor = await IsCurrentMentorOfAsync(me, req.EmployeeId, today, ct);

        if (!isOwner && !isCurrentMentor)
            throw AppException.Forbidden("GOAL_CREATE_FORBIDDEN", "Chỉ chủ sở hữu hoặc Mentor hiện tại được tạo mục tiêu.");

        ValidateGoalContent(req.Title, req.Description, req.SuccessCriteria, req.StartOn, req.DueOn);
        var competency = CompetencyRules.Validate(req.CompetencyType, req.Competency, req.CurrentLevel, req.TargetLevel);

        var goal = new DevelopmentGoal
        {
            EmployeeId = req.EmployeeId,
            CreatedById = me,
            CompetencyType = req.CompetencyType,
            Competency = competency,
            CurrentLevel = req.CurrentLevel,
            TargetLevel = req.TargetLevel,
            Title = req.Title.Trim(),
            Description = req.Description.Trim(),
            SuccessCriteria = req.SuccessCriteria.Trim(),
            StartOn = req.StartOn,
            DueOn = req.DueOn,
            Progress = 0,
            Status = GoalStatus.Draft
        };

        _uow.DevelopmentGoals.Add(goal);
        _audit.Add(me, "GOAL_CREATE", "DevelopmentGoal", goal.Id.ToString(),
            after: new { goal.EmployeeId, goal.Title, goal.StartOn, goal.DueOn, goal.Status });
        await _uow.SaveChangesAsync(ct);

        var creator = await _uow.Employees.AsNoTracking().FirstAsync(e => e.Id == me, ct);
        goal.Employee = emp;
        goal.CreatedBy = creator;
        return MapGoal(goal, today);
    }

    public async Task<GoalDto> UpdateDraftAsync(Guid id, UpdateGoalRequest req, string? ifMatch, CancellationToken ct)
    {
        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.Status != GoalStatus.Draft)
            throw AppException.Conflict("GOAL_NOT_DRAFT", "Chỉ có thể chỉnh sửa mục tiêu ở trạng thái Nháp (Draft).");

        if (goal.CreatedById != _currentUser.EmployeeId)
            throw AppException.Forbidden("ONLY_CREATOR_CAN_EDIT", "Chỉ người tạo mục tiêu được chỉnh sửa bản nháp.");

        var title = req.Title?.Trim() ?? goal.Title;
        var desc = req.Description?.Trim() ?? goal.Description;
        var criteria = req.SuccessCriteria?.Trim() ?? goal.SuccessCriteria;
        var startOn = req.StartOn ?? goal.StartOn;
        var dueOn = req.DueOn ?? goal.DueOn;

        ValidateGoalContent(title, desc, criteria, startOn, dueOn);

        var competencyType = req.CompetencyType ?? goal.CompetencyType;
        var currentLevel = req.CurrentLevel ?? goal.CurrentLevel;
        var targetLevel = req.TargetLevel ?? goal.TargetLevel;
        goal.Competency = CompetencyRules.Validate(competencyType, req.Competency ?? goal.Competency, currentLevel, targetLevel);
        goal.CompetencyType = competencyType;
        goal.CurrentLevel = currentLevel;
        goal.TargetLevel = targetLevel;

        goal.Title = title;
        goal.Description = desc;
        goal.SuccessCriteria = criteria;
        goal.StartOn = startOn;
        goal.DueOn = dueOn;

        _audit.Add(_currentUser.EmployeeId, "GOAL_UPDATE", "DevelopmentGoal", goal.Id.ToString(),
            after: new { goal.Title, goal.StartOn, goal.DueOn });
        await _uow.SaveChangesAsync(ct);

        return MapGoal(goal, _clock.TodayVn);
    }

    public async Task<GoalDto> SubmitAsync(Guid id, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.Status != GoalStatus.Draft)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể gửi xác nhận mục tiêu ở trạng thái Nháp.");

        if (goal.CreatedById != _currentUser.EmployeeId)
            throw AppException.Forbidden("ONLY_CREATOR_CAN_SUBMIT", "Chỉ người tạo mục tiêu được gửi xác nhận.");

        // Ensure mentee currently has a mentor so approval can happen
        var currentMentor = await GetActiveMentorAssignmentAsync(goal.EmployeeId, today, ct);
        if (currentMentor is null)
            throw AppException.Unprocessable("NO_ACTIVE_MENTOR", "Nhân sự chưa có Mentor hiện tại nên chưa thể gửi phê duyệt mục tiêu.");

        goal.Status = GoalStatus.Pending;
        goal.ReturnReason = null;

        _audit.Add(_currentUser.EmployeeId, "GOAL_SUBMIT", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Status = "Draft" }, after: new { Status = "Pending" });
        await _uow.SaveChangesAsync(ct);

        return MapGoal(goal, today);
    }

    public async Task<GoalDto> ConfirmAsync(Guid id, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;
        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.Status != GoalStatus.Pending)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể xác nhận mục tiêu ở trạng thái Chờ xác nhận (Pending).");

        // GOAL-03: Creator cannot confirm their own goal
        if (goal.CreatedById == me)
            throw AppException.Forbidden("CREATOR_CANNOT_CONFIRM", "Người tạo mục tiêu không thể tự xác nhận mục tiêu của chính mình.");

        await EnsureCounterpartyPermissionAsync(goal, me, today, ct);

        goal.Status = GoalStatus.InProgress;
        _audit.Add(me, "GOAL_CONFIRM", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Status = "Pending" }, after: new { Status = "InProgress" });
        await _uow.SaveChangesAsync(ct);

        return MapGoal(goal, today);
    }

    public async Task<GoalDto> ReturnAsync(Guid id, GoalReasonRequest req, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;
        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do trả về.");

        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.Status != GoalStatus.Pending)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể trả về mục tiêu ở trạng thái Chờ xác nhận (Pending).");

        if (goal.CreatedById == me)
            throw AppException.Forbidden("CREATOR_CANNOT_RETURN", "Người tạo không thể tự trả về mục tiêu của chính mình.");

        await EnsureCounterpartyPermissionAsync(goal, me, today, ct);

        goal.Status = GoalStatus.Draft;
        goal.ReturnReason = req.Reason.Trim();
        _audit.Add(me, "GOAL_RETURN", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Status = "Pending" }, after: new { Status = "Draft" }, reason: goal.ReturnReason);
        await _uow.SaveChangesAsync(ct);

        return MapGoal(goal, today);
    }

    public async Task<GoalDto> AddUpdateAsync(Guid id, AddGoalUpdateRequest req, string? ifMatch, CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.EmployeeId != me)
            throw AppException.Forbidden("ONLY_OWNER_CAN_UPDATE", "Chỉ chủ sở hữu mục tiêu được cập nhật tiến độ.");

        if (goal.Status != GoalStatus.InProgress)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể cập nhật tiến độ khi mục tiêu đang thực hiện (InProgress).");

        if (req.Progress < 0 || req.Progress > 100)
            throw AppException.Validation("progress", "Tiến độ phải nằm trong khoảng 0 đến 100.");

        if (string.IsNullOrWhiteSpace(req.Note))
            throw AppException.Validation("note", "Vui lòng nhập ghi chú cập nhật tiến độ.");

        var oldProgress = goal.Progress;
        goal.Progress = req.Progress;

        _uow.GoalUpdates.Add(new GoalUpdate
        {
            GoalId = goal.Id,
            AuthorId = me,
            Progress = req.Progress,
            Note = req.Note.Trim()
        });

        _audit.Add(me, "GOAL_PROGRESS_UPDATE", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Progress = oldProgress }, after: new { Progress = req.Progress });
        await _uow.SaveChangesAsync(ct);

        return MapGoal(goal, _clock.TodayVn);
    }

    public async Task<EvidenceDto> AddTextOrLinkEvidenceAsync(Guid id, AddTextOrLinkEvidenceRequest req, CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var goal = await LoadGoalWithNavAsync(id, ct);

        if (goal.EmployeeId != me)
            throw AppException.Forbidden("ONLY_OWNER_CAN_ADD_EVIDENCE", "Chỉ chủ sở hữu mục tiêu được thêm minh chứng.");

        if (goal.Status != GoalStatus.InProgress)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể thêm minh chứng khi mục tiêu đang thực hiện (InProgress).");

        if (req.Kind == EvidenceKind.File)
            throw AppException.Validation("kind", "Vui lòng dùng endpoint tải lên tệp cho minh chứng dạng File.");

        var content = (req.Content ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(content) || content.Length > 2000)
            throw AppException.Validation("content", "Nội dung minh chứng bắt buộc và tối đa 2000 ký tự.");

        if (req.Kind == EvidenceKind.Link)
        {
            if (!Uri.TryCreate(content, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttps)
                throw AppException.Validation("content", "Liên kết minh chứng phải sử dụng giao thức HTTPS hợp lệ.");
        }

        var ev = new Evidence
        {
            GoalId = goal.Id,
            AuthorId = me,
            Kind = req.Kind,
            Content = content
        };

        _uow.Evidences.Add(ev);
        _audit.Add(me, "GOAL_EVIDENCE_ADD", "Evidence", ev.Id.ToString(),
            after: new { goal.Id, req.Kind });
        await _uow.SaveChangesAsync(ct);

        return new EvidenceDto(ev.Id, me, goal.Employee.FullName, ev.Kind, ev.Content, null, null, null, ev.CreatedAt);
    }

    public async Task<EvidenceDto> AddFileEvidenceAsync(Guid id, Stream fileStream, string fileName, long length, CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var goal = await LoadGoalWithNavAsync(id, ct);

        if (goal.EmployeeId != me)
            throw AppException.Forbidden("ONLY_OWNER_CAN_ADD_EVIDENCE", "Chỉ chủ sở hữu mục tiêu được tải lên minh chứng.");

        if (goal.Status != GoalStatus.InProgress)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể tải lên minh chứng khi mục tiêu đang thực hiện (InProgress).");

        if (length <= 0)
            throw AppException.Validation("file", "Tệp tải lên không được rỗng.");

        if (length > MaxFileSizeBytes)
            throw AppException.Validation("file", "Kích thước tệp tối đa là 10 MB.");

        // Read into memory buffer (<= 10MB) to verify magic bytes signature cleanly
        using var ms = new MemoryStream();
        await fileStream.CopyToAsync(ms, ct);
        if (ms.Length > MaxFileSizeBytes)
            throw AppException.Validation("file", "Kích thước tệp tối đa là 10 MB.");

        var bytes = ms.ToArray();
        var detected = DetectAllowedFileSignature(bytes);
        if (detected is null)
            throw AppException.Validation("file", "Chỉ chấp nhận tệp PDF, PNG hoặc JPEG hợp lệ (đã kiểm tra chữ ký tệp).");

        var (ext, contentType) = detected.Value;
        var safeDisplayName = Path.GetFileName(string.IsNullOrWhiteSpace(fileName) ? $"evidence{ext}" : fileName);
        if (safeDisplayName.Length > 255) safeDisplayName = safeDisplayName[..255];

        ms.Position = 0;
        var storageKey = await _storage.SaveAsync(ms, ext, ct);

        try
        {
            var ev = new Evidence
            {
                GoalId = goal.Id,
                AuthorId = me,
                Kind = EvidenceKind.File,
                StorageKey = storageKey,
                FileName = safeDisplayName,
                ContentType = contentType,
                Size = bytes.LongLength
            };

            _uow.Evidences.Add(ev);
            _audit.Add(me, "GOAL_EVIDENCE_UPLOAD", "Evidence", ev.Id.ToString(),
                after: new { goal.Id, FileName = safeDisplayName, ContentType = contentType, Size = bytes.LongLength });
            await _uow.SaveChangesAsync(ct);

            return new EvidenceDto(ev.Id, me, goal.Employee.FullName, ev.Kind, null, ev.FileName, ev.ContentType, ev.Size, ev.CreatedAt);
        }
        catch
        {
            await _storage.DeleteIfExistsAsync(storageKey, ct);
            throw;
        }
    }

    public async Task<EvidenceFileDownload> DownloadEvidenceAsync(Guid evidenceId, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var ev = await _uow.Evidences.AsNoTracking()
            .Include(e => e.Goal)
            .FirstOrDefaultAsync(e => e.Id == evidenceId, ct)
            ?? throw AppException.NotFound("EVIDENCE_NOT_FOUND", "Không tìm thấy minh chứng.");

        var me = _currentUser.EmployeeId;
        var isOwner = ev.Goal.EmployeeId == me;
        var isCurrentMentor = await IsCurrentMentorOfAsync(me, ev.Goal.EmployeeId, today, ct);

        if (!isOwner && !isCurrentMentor && !_currentUser.IsHead)
            throw AppException.Forbidden("EVIDENCE_DOWNLOAD_FORBIDDEN", "Bạn không có quyền tải xuống minh chứng này.");

        if (ev.Kind != EvidenceKind.File || string.IsNullOrWhiteSpace(ev.StorageKey))
            throw AppException.BadRequest("NOT_A_FILE", "Minh chứng này không phải tệp đính kèm.");

        var stream = await _storage.OpenReadAsync(ev.StorageKey, ct)
            ?? throw AppException.NotFound("FILE_NOT_FOUND", "Không tìm thấy tệp minh chứng trên hệ thống lưu trữ.");

        return new EvidenceFileDownload(stream, ev.ContentType ?? "application/octet-stream", ev.FileName ?? "evidence");
    }

    public async Task<GoalDto> RequestReviewAsync(Guid id, string? ifMatch, CancellationToken ct)
    {
        var me = _currentUser.EmployeeId;
        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.EmployeeId != me)
            throw AppException.Forbidden("ONLY_OWNER_CAN_REQUEST_REVIEW", "Chỉ chủ sở hữu mục tiêu được gửi yêu cầu nghiệm thu.");

        if (goal.Status != GoalStatus.InProgress)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể gửi nghiệm thu khi mục tiêu đang thực hiện (InProgress).");

        // GOAL-09: progress must be 100
        if (goal.Progress != 100)
            throw AppException.Unprocessable("PROGRESS_NOT_COMPLETE", "Tiến độ phải đạt 100% trước khi gửi nghiệm thu.");

        // GOAL-08: at least one evidence required
        var hasEvidence = await _uow.Evidences.Query().AnyAsync(e => e.GoalId == goal.Id, ct);
        if (!hasEvidence)
            throw AppException.Unprocessable("EVIDENCE_REQUIRED", "Cần tối thiểu một minh chứng trước khi gửi nghiệm thu.");

        var currentMentor = await GetActiveMentorAssignmentAsync(goal.EmployeeId, _clock.TodayVn, ct);
        if (currentMentor is null)
            throw AppException.Unprocessable("NO_ACTIVE_MENTOR", "Chưa có Mentor hiện tại để nghiệm thu mục tiêu.");

        goal.Status = GoalStatus.InReview;
        _audit.Add(me, "GOAL_REQUEST_REVIEW", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Status = "InProgress" }, after: new { Status = "InReview" });
        await _uow.SaveChangesAsync(ct);

        return MapGoal(goal, _clock.TodayVn);
    }

    public async Task<GoalDto> CompleteAsync(Guid id, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;
        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.Status != GoalStatus.InReview)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể hoàn thành mục tiêu đang ở trạng thái Chờ nghiệm thu (InReview).");

        if (!await IsCurrentMentorOfAsync(me, goal.EmployeeId, today, ct))
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại của nhân sự được nghiệm thu hoàn thành mục tiêu.");

        goal.Status = GoalStatus.Completed;
        _audit.Add(me, "GOAL_COMPLETE", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Status = "InReview" }, after: new { Status = "Completed" });
        await _uow.SaveChangesAsync(ct);

        // IDP-05: If linked to an IDP plan item, check if all active plan goals are completed
        if (goal.PlanItemId.HasValue)
        {
            await RefreshLinkedPlanStatusAsync(goal.PlanItemId.Value, ct);
        }

        return MapGoal(goal, today);
    }

    public async Task<GoalDto> RequestChangesAsync(Guid id, GoalReasonRequest req, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;
        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do yêu cầu chỉnh sửa.");

        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.Status != GoalStatus.InReview)
            throw AppException.Conflict("INVALID_STATE", "Chỉ có thể yêu cầu chỉnh sửa mục tiêu ở trạng thái Chờ nghiệm thu (InReview).");

        if (!await IsCurrentMentorOfAsync(me, goal.EmployeeId, today, ct))
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại được yêu cầu chỉnh sửa mục tiêu.");

        goal.Status = GoalStatus.InProgress;
        goal.ReturnReason = req.Reason.Trim();
        _audit.Add(me, "GOAL_REQUEST_CHANGES", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Status = "InReview" }, after: new { Status = "InProgress" }, reason: goal.ReturnReason);
        await _uow.SaveChangesAsync(ct);

        return MapGoal(goal, today);
    }

    public async Task<GoalDto> CancelAsync(Guid id, GoalReasonRequest req, string? ifMatch, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;
        if (string.IsNullOrWhiteSpace(req.Reason))
            throw AppException.Validation("reason", "Vui lòng nhập lý do hủy mục tiêu.");

        var goal = await LoadGoalWithNavAsync(id, ct);
        RowVersionHelper.VerifyIfMatch(goal.RowVersion, ifMatch);

        if (goal.Status == GoalStatus.Completed || goal.Status == GoalStatus.Cancelled)
            throw AppException.Conflict("GOAL_TERMINAL", "Mục tiêu đã kết thúc và không thể thay đổi.");

        if (!await IsCurrentMentorOfAsync(me, goal.EmployeeId, today, ct))
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại được hủy mục tiêu.");

        var oldStatus = goal.Status;
        goal.Status = GoalStatus.Cancelled;
        goal.CancelReason = req.Reason.Trim();
        _audit.Add(me, "GOAL_CANCEL", "DevelopmentGoal", goal.Id.ToString(),
            before: new { Status = oldStatus.ToString() }, after: new { Status = "Cancelled" }, reason: goal.CancelReason);
        await _uow.SaveChangesAsync(ct);

        // IDP-06: If linked to an IDP plan item, mark plan NeedsAttention
        if (goal.PlanItemId.HasValue)
        {
            await RefreshLinkedPlanStatusAsync(goal.PlanItemId.Value, ct);
        }

        return MapGoal(goal, today);
    }

    public async Task<FeedbackDto> CreateFeedbackAsync(CreateFeedbackRequest req, CancellationToken ct)
    {
        var today = _clock.TodayVn;
        var me = _currentUser.EmployeeId;

        var content = (req.Content ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(content) || content.Length > 4000)
            throw AppException.Validation("content", "Nội dung phản hồi bắt buộc và tối đa 4000 ký tự.");

        var assignment = await _uow.MentorAssignments.Query()
            .Include(m => m.Mentor)
            .FirstOrDefaultAsync(m => m.Id == req.MentorAssignmentId, ct)
            ?? throw AppException.NotFound("MENTOR_ASSIGNMENT_NOT_FOUND", "Không tìm thấy phân công Mentor.");

        var isActive = assignment.StartOn <= today && (assignment.EndExclusive == null || assignment.EndExclusive > today);
        if (!isActive || assignment.MentorId != me)
            throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại của phân công đang hiệu lực được ghi phản hồi.");

        if (req.GoalId.HasValue)
        {
            var goal = await _uow.DevelopmentGoals.AsNoTracking().FirstOrDefaultAsync(g => g.Id == req.GoalId.Value, ct)
                ?? throw AppException.NotFound("GOAL_NOT_FOUND", "Không tìm thấy mục tiêu liên kết.");
            if (goal.EmployeeId != assignment.MenteeId)
                throw AppException.Validation("goalId", "Mục tiêu không thuộc về Mentee này.");
        }

        var fb = new Feedback
        {
            MentorAssignmentId = assignment.Id,
            GoalId = req.GoalId,
            AuthorId = me,
            Content = content
        };

        _uow.Feedbacks.Add(fb);
        _audit.Add(me, "FEEDBACK_CREATE", "Feedback", fb.Id.ToString(),
            after: new { fb.MentorAssignmentId, fb.GoalId });
        await _uow.SaveChangesAsync(ct);

        return new FeedbackDto(fb.Id, fb.GoalId, fb.MentorAssignmentId, me, assignment.Mentor.FullName, fb.Content, fb.CreatedAt);
    }

    private async Task RefreshLinkedPlanStatusAsync(Guid planItemId, CancellationToken ct)
    {
        var item = await _uow.DevelopmentPlanItems.Query()
            .Include(i => i.Plan)
            .ThenInclude(p => p.Items)
            .ThenInclude(i => i.LinkedGoal)
            .FirstOrDefaultAsync(i => i.Id == planItemId, ct);

        if (item?.Plan is null) return;
        var plan = item.Plan;
        if (plan.Status != DevelopmentPlanStatus.Active && plan.Status != DevelopmentPlanStatus.NeedsAttention)
            return;

        // Effective items: items that have not been replaced by a confirmed replacement item
        var replacedIds = plan.Items
            .Where(i => i.ReplacedItemId.HasValue && i.ConfirmedByEmployee && i.LinkedGoal is not null)
            .Select(i => i.ReplacedItemId!.Value)
            .ToHashSet();

        var effectiveGoals = plan.Items
            .Where(i => !replacedIds.Contains(i.Id) && i.LinkedGoal is not null)
            .Select(i => i.LinkedGoal!)
            .ToList();

        if (effectiveGoals.Any(g => g.Status == GoalStatus.Cancelled))
        {
            plan.Status = DevelopmentPlanStatus.NeedsAttention;
            await _uow.SaveChangesAsync(ct);
        }
        else if (effectiveGoals.Count > 0 && effectiveGoals.All(g => g.Status == GoalStatus.Completed))
        {
            plan.Status = DevelopmentPlanStatus.Completed;
            await _uow.SaveChangesAsync(ct);
        }
    }

    private async Task EnsureCounterpartyPermissionAsync(DevelopmentGoal goal, Guid actorEmployeeId, DateOnly today, CancellationToken ct)
    {
        if (goal.CreatedById == goal.EmployeeId)
        {
            // Owner created -> current active mentor must confirm/return
            if (!await IsCurrentMentorOfAsync(actorEmployeeId, goal.EmployeeId, today, ct))
                throw AppException.Forbidden("CURRENT_MENTOR_REQUIRED", "Chỉ Mentor hiện tại được xác nhận hoặc trả về mục tiêu này.");
        }
        else
        {
            // Mentor created -> owner must confirm/return
            if (actorEmployeeId != goal.EmployeeId)
                throw AppException.Forbidden("OWNER_REQUIRED", "Chỉ chủ sở hữu mục tiêu được xác nhận hoặc trả về mục tiêu này.");
        }
    }

    private async Task<MentorAssignment?> GetActiveMentorAssignmentAsync(Guid menteeId, DateOnly today, CancellationToken ct)
        => await _uow.MentorAssignments.AsNoTracking()
            .FirstOrDefaultAsync(m => m.MenteeId == menteeId && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today), ct);

    private async Task<bool> IsCurrentMentorOfAsync(Guid mentorId, Guid menteeId, DateOnly today, CancellationToken ct)
        => await _uow.MentorAssignments.Query().AnyAsync(
            m => m.MentorId == mentorId && m.MenteeId == menteeId && m.StartOn <= today && (m.EndExclusive == null || m.EndExclusive > today), ct);

    private async Task<DevelopmentGoal> LoadGoalWithNavAsync(Guid id, CancellationToken ct)
        => await _uow.DevelopmentGoals.Query()
            .Include(g => g.Employee)
            .Include(g => g.CreatedBy)
            .FirstOrDefaultAsync(g => g.Id == id, ct)
            ?? throw AppException.NotFound("GOAL_NOT_FOUND", "Không tìm thấy mục tiêu phát triển.");

    private static void ValidateGoalContent(string title, string desc, string criteria, DateOnly startOn, DateOnly dueOn)
    {
        var errors = new Dictionary<string, string[]>();
        if (string.IsNullOrWhiteSpace(title) || title.Trim().Length > 200)
            errors["title"] = ["Tiêu đề bắt buộc và tối đa 200 ký tự."];
        if (string.IsNullOrWhiteSpace(desc) || desc.Trim().Length > 2000)
            errors["description"] = ["Má tả bắt buộc và tối đa 2000 ký tự."];
        if (string.IsNullOrWhiteSpace(criteria) || criteria.Trim().Length > 2000)
            errors["successCriteria"] = ["Tiêu chí hoàn thành bắt buộc và tối đa 2000 ký tự."];
        if (dueOn < startOn)
            errors["dueOn"] = ["Hạn hoàn thành phải lớn hơn hoặc bằng ngày bắt đầu."];

        if (errors.Count > 0)
            throw AppException.BadRequest("VALIDATION_ERROR", "Tháng tin mục tiêu không hợp lệ.", errors);
    }

    public static (string Ext, string ContentType)? DetectAllowedFileSignature(byte[] bytes)
    {
        // PDF: %PDF-
        if (bytes.Length >= 5 && bytes[0] == 0x25 && bytes[1] == 0x50 && bytes[2] == 0x44 && bytes[3] == 0x46 && bytes[4] == 0x2D)
            return (".pdf", "application/pdf");

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if (bytes.Length >= 8 && bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
            && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A)
            return (".png", "image/png");

        // JPEG: FF D8 FF
        if (bytes.Length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF)
            return (".jpg", "image/jpeg");

        return null;
    }

    private static GoalDto MapGoal(DevelopmentGoal g, DateOnly today) => new(
        g.Id, g.EmployeeId, g.Employee.Code, g.Employee.FullName,
        g.CreatedById, g.CreatedBy.FullName,
        g.Title, g.Description, g.SuccessCriteria,
        g.StartOn, g.DueOn, g.Progress, g.Status,
        today > g.DueOn && g.Status != GoalStatus.Completed && g.Status != GoalStatus.Cancelled,
        g.PlanItemId, g.ReturnReason, g.CancelReason,
        RowVersionHelper.ToBase64(g.RowVersion), g.CreatedAt, g.UpdatedAt,
        g.CompetencyType, g.Competency, g.CurrentLevel, g.TargetLevel);
}


