import type { ProjectAssignmentDto, ProjectRole, ProjectType } from '@/shared/types/api';

export const projectTypes: Record<ProjectType, string> = {
  Internal: 'Nội bộ',
  Client: 'Khách hàng',
  Research: 'Nghiên cứu',
  Unclassified: 'Chưa phân loại',
};

export const projectTypeOptions = Object.entries(projectTypes).map(([value, label]) => ({ value, label }));

export const projectRoles: Record<ProjectRole, string> = {
  PM: 'Quản lý dự án (PM)',
  TL: 'Trưởng nhóm kỹ thuật (TL)',
  Member: 'Thành viên dự án',
};

export const assignmentStates = {
  active: { label: 'Đang tham gia', color: 'green' },
  scheduled: { label: 'Sắp tham gia', color: 'gold' },
  ended: { label: 'Đã kết thúc', color: 'default' },
};

const businessDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });

export function assignmentState(assignment: ProjectAssignmentDto) {
  if (assignment.isActive) return 'active';
  return assignment.startOn > businessDate.format(new Date()) ? 'scheduled' : 'ended';
}
