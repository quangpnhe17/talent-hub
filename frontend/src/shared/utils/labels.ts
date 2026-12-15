import type {
  AssessmentResultStatus,
  AssessmentSource,
  AssessmentTaskStatus,
  CycleStatus,
  DevelopmentPlanStatus,
  EmployeeStatus,
  EvidenceKind,
  GoalStatus,
  MentorFocusArea,
  ProjectRole,
  ProjectStatus,
} from '@/shared/types/api';

export interface StatusMeta {
  label: string;
  color: string;
}

export const EMPLOYEE_STATUS_META: Record<EmployeeStatus, StatusMeta> = {
  Active: { label: 'Đang làm việc', color: 'green' },
  Inactive: { label: 'Ngừng hoạt động', color: 'default' },
};

export const PROJECT_STATUS_META: Record<ProjectStatus, StatusMeta> = {
  Active: { label: 'Đang hoạt động', color: 'green' },
  Closed: { label: 'Đã đóng', color: 'default' },
};

export const PROJECT_ROLE_META: Record<ProjectRole, StatusMeta> = {
  PM: { label: 'Quản lý dự án', color: 'geekblue' },
  TL: { label: 'Trưởng nhóm kỹ thuật', color: 'blue' },
  Member: { label: 'Thành viên', color: 'default' },
};

export const GOAL_STATUS_META: Record<GoalStatus, StatusMeta> = {
  Draft: { label: 'Bản nháp', color: 'default' },
  Pending: { label: 'Chờ xác nhận', color: 'orange' },
  InProgress: { label: 'Đang thực hiện', color: 'blue' },
  InReview: { label: 'Chờ nghiệm thu', color: 'purple' },
  Completed: { label: 'Hoàn thành', color: 'green' },
  Cancelled: { label: 'Đã hủy', color: 'red' },
};

export const EVIDENCE_KIND_META: Record<EvidenceKind, StatusMeta> = {
  Link: { label: 'Liên kết', color: 'blue' },
  Text: { label: 'Ghi chú', color: 'default' },
  File: { label: 'Tệp đính kèm', color: 'geekblue' },
};

export const CYCLE_STATUS_META: Record<CycleStatus, StatusMeta> = {
  Draft: { label: 'Bản nháp', color: 'default' },
  Open: { label: 'Đang mở đánh giá', color: 'blue' },
  Reviewing: { label: 'Đang rà soát', color: 'orange' },
  Approved: { label: 'Đã phê duyệt', color: 'purple' },
  Published: { label: 'Đã công bố', color: 'green' },
  Closed: { label: 'Đã kết thúc', color: 'default' },
  Cancelled: { label: 'Đã hủy', color: 'red' },
};

export const ASSESSMENT_SOURCE_META: Record<AssessmentSource, StatusMeta> = {
  PM: { label: 'Quản lý dự án (PM)', color: 'geekblue' },
  TL: { label: 'Trưởng nhóm kỹ thuật (TL)', color: 'blue' },
  Head: { label: 'Trưởng phòng ban (BU Head)', color: 'purple' },
  Mentor: { label: 'Người hướng dẫn (Mentor)', color: 'cyan' },
  Self: { label: 'Tự đánh giá', color: 'default' },
};

export const TASK_STATUS_META: Record<AssessmentTaskStatus, StatusMeta> = {
  Pending: { label: 'Chưa thực hiện', color: 'orange' },
  Draft: { label: 'Đang lưu nháp', color: 'blue' },
  Submitted: { label: 'Đã nộp', color: 'green' },
  Expired: { label: 'Đã hết hạn', color: 'default' },
  Superseded: { label: 'Đã thay người', color: 'default' },
  Waived: { label: 'Miễn trừ', color: 'default' },
};

export const RESULT_STATUS_META: Record<AssessmentResultStatus, StatusMeta> = {
  Calculated: { label: 'Chờ rà soát', color: 'orange' },
  InsufficientData: { label: 'Thiếu dữ liệu', color: 'red' },
  Reviewed: { label: 'Đã rà soát', color: 'blue' },
  Approved: { label: 'Đã phê duyệt', color: 'green' },
};

export const PLAN_STATUS_META: Record<DevelopmentPlanStatus, StatusMeta> = {
  Draft: { label: 'Chờ nhân viên xác nhận', color: 'orange' },
  Active: { label: 'Đang thực hiện', color: 'blue' },
  NeedsAttention: { label: 'Cần bổ sung mục tiêu', color: 'red' },
  Completed: { label: 'Hoàn thành', color: 'green' },
  Cancelled: { label: 'Đã hủy', color: 'default' },
};

export const BOX_LABELS: Record<number, { shortName: string; description: string }> = {
  1: { shortName: 'Cần hỗ trợ sát', description: 'Hiệu suất thấp · Tiềm năng thấp' },
  2: { shortName: 'Cần củng cố kỹ năng', description: 'Hiệu suất trung bình · Tiềm năng thấp' },
  3: { shortName: 'Chuyên gia ổn định', description: 'Hiệu suất cao · Tiềm năng thấp' },
  4: { shortName: 'Cần rà soát hiệu suất', description: 'Hiệu suất thấp · Tiềm năng trung bình' },
  5: { shortName: 'Nhân sự nòng cốt', description: 'Hiệu suất trung bình · Tiềm năng trung bình' },
  6: { shortName: 'Chuyên gia nâng cao', description: 'Hiệu suất cao · Tiềm năng trung bình' },
  7: { shortName: 'Tiềm năng cần thử thách', description: 'Hiệu suất thấp · Tiềm năng cao' },
  8: { shortName: 'Nhân sự tăng trưởng', description: 'Hiệu suất trung bình · Tiềm năng cao' },
  9: { shortName: 'Ngôi sao kế cận', description: 'Hiệu suất cao · Tiềm năng cao' },
};

export const GRADE_OPTIONS = [
  { value: 'Fresher', label: 'Mới vào nghề (Fresher)' },
  { value: 'Junior', label: 'Sơ cấp (Junior)' },
  { value: 'Middle', label: 'Trung cấp (Middle)' },
  { value: 'Senior', label: 'Cao cấp (Senior)' },
  { value: 'Lead', label: 'Trưởng nhóm (Lead)' },
  { value: 'Manager', label: 'Quản lý (Manager)' },
  { value: 'Head of Department', label: 'Trưởng phòng ban (Head of Department)' },
];

export function getGoalStatusMeta(status: string): StatusMeta {
  return GOAL_STATUS_META[status as GoalStatus] ?? { label: status, color: 'default' };
}

export function getCycleStatusMeta(status?: string | null): StatusMeta {
  if (!status) return { label: '—', color: 'default' };
  return CYCLE_STATUS_META[status as CycleStatus] ?? { label: status, color: 'default' };
}

export function getTaskStatusMeta(status: string): StatusMeta {
  return TASK_STATUS_META[status as AssessmentTaskStatus] ?? { label: status, color: 'default' };
}

export function getSourceMeta(source: string): StatusMeta {
  return ASSESSMENT_SOURCE_META[source as AssessmentSource] ?? { label: source, color: 'default' };
}

export function getResultStatusMeta(status: string): StatusMeta {
  return RESULT_STATUS_META[status as AssessmentResultStatus] ?? { label: status, color: 'default' };
}

export function getPlanStatusMeta(status: string): StatusMeta {
  return PLAN_STATUS_META[status as DevelopmentPlanStatus] ?? { label: status, color: 'default' };
}

export function getRoleLabel(role: string): string {
  return PROJECT_ROLE_META[role as ProjectRole]?.label ?? role;
}

export function getBoxShortName(box?: number | null): string {
  if (!box) return 'Chưa xếp loại';
  return BOX_LABELS[box]?.shortName ?? `Nhóm ${box}`;
}

export const MENTOR_FOCUS_META: Record<MentorFocusArea, StatusMeta> = {
  Technical: { label: 'Kỹ thuật chuyên môn', color: 'blue' },
  Leadership: { label: 'Lãnh đạo & quản lý đội nhóm', color: 'purple' },
  ProjectManagement: { label: 'Quản trị dự án', color: 'geekblue' },
  BusinessDomain: { label: 'Nghiệp vụ (Domain)', color: 'gold' },
  Quality: { label: 'Chất lượng & kiểm thử', color: 'cyan' },
  Career: { label: 'Định hướng nghề nghiệp', color: 'gold' },
  SoftSkills: { label: 'Kỹ năng mềm', color: 'green' },
};

export function getMentorFocusMeta(area?: string | null): StatusMeta {
  if (!area) return { label: 'Chưa đăng ký', color: 'default' };
  return MENTOR_FOCUS_META[area as MentorFocusArea] ?? { label: area, color: 'default' };
}
