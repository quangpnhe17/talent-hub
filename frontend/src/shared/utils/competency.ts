import type { CompetencyType, ProficiencyLevel } from '@/shared/types/api';

export const COMPETENCY_TYPE_META: Record<CompetencyType, { label: string; hint: string; color: string }> = {
  Domain: { label: 'Nghiệp vụ (Domain)', hint: 'Thường cho BA, Tester', color: 'gold' },
  Technology: { label: 'Công nghệ / Framework / Công cụ', hint: 'Thường cho Dev, Tester, DevOps', color: 'blue' },
  EngineeringSkill: { label: 'Kỹ năng kỹ thuật', hint: 'Thiết kế, review, kiểm thử…', color: 'geekblue' },
  Management: { label: 'Quản lý', hint: 'Thường cho PM, Lead', color: 'purple' },
  SoftSkill: { label: 'Kỹ năng mềm', hint: 'Mọi vai trò', color: 'green' },
};

export const PROFICIENCY_META: Record<ProficiencyLevel, { label: string; rank: number }> = {
  Basic: { label: 'Cơ bản', rank: 1 },
  Developing: { label: 'Đang phát triển', rank: 2 },
  Proficient: { label: 'Thành thạo', rank: 3 },
  Advanced: { label: 'Nâng cao', rank: 4 },
  Expert: { label: 'Chuyên gia', rank: 5 },
};

export const COMPETENCY_TYPE_OPTIONS = (Object.keys(COMPETENCY_TYPE_META) as CompetencyType[]).map((k) => ({
  value: k,
  label: COMPETENCY_TYPE_META[k].label,
}));

export const PROFICIENCY_OPTIONS = (Object.keys(PROFICIENCY_META) as ProficiencyLevel[]).map((k) => ({
  value: k,
  label: `${PROFICIENCY_META[k].rank}. ${PROFICIENCY_META[k].label}`,
}));

/** Gợi ý năng lực theo loại — chọn nhanh hoặc tự nhập. */
export const COMPETENCY_SUGGESTIONS: Record<CompetencyType, string[]> = {
  Domain: [
    'Core Banking – tài khoản & giao dịch',
    'Thanh toán liên ngân hàng (Napas, SWIFT)',
    'Đối soát giao dịch',
    'Hoàn tiền thanh toán',
    'Kế toán & khóa sổ ERP',
    'Ký số & ủy quyền hợp đồng',
    'Cho vay & tín dụng',
    'Quản lý SLA dịch vụ khách hàng',
  ],
  Technology: [
    '.NET 8 + EF Core',
    'ASP.NET Core Web API',
    'React + TypeScript',
    'Angular',
    'Java Spring Boot',
    'SQL Server',
    'PostgreSQL',
    'Kafka',
    'RabbitMQ',
    'Redis',
    'Docker & Kubernetes',
    'CI/CD (GitHub Actions, Azure DevOps)',
    'Playwright',
    'Selenium',
    'k6 / JMeter',
    'Postman – kiểm thử API',
    'OpenTelemetry',
  ],
  EngineeringSkill: [
    'Thiết kế API',
    'Thiết kế hệ thống (system design)',
    'Code review',
    'Unit test / TDD',
    'Thiết kế ca kiểm thử',
    'Kiểm thử hiệu năng',
    'Kiểm thử bảo mật',
    'Gỡ lỗi & phân tích sự cố',
    'Tối ưu hiệu năng',
    'Viết tài liệu kỹ thuật',
  ],
  Management: [
    'Quản lý phạm vi',
    'Quản lý tiến độ',
    'Quản lý rủi ro',
    'Quản lý stakeholder',
    'Quản lý chi phí / ngân sách',
    'Quản lý chất lượng',
    'Quản lý nguồn lực',
    'Quản lý thay đổi',
    'Điều phối Agile / Scrum',
    'Kèm cặp & phát triển thành viên',
  ],
  SoftSkill: [
    'Giao tiếp với khách hàng',
    'Thuyết trình',
    'Đàm phán',
    'Làm việc nhóm',
    'Quản lý thời gian',
    'Tiếng Anh giao tiếp',
  ],
};

/** Loại năng lực mặc định theo chức danh. */
export function defaultCompetencyType(jobTitle?: string | null): CompetencyType {
  const t = (jobTitle ?? '').toLowerCase();
  if (t.includes('quản lý dự án') || t.includes('project manager') || t.includes('pm')) return 'Management';
  if (t.includes('phân tích nghiệp vụ') || t.includes('business analyst') || t.includes('ba')) return 'Domain';
  return 'Technology';
}

export function competencyLevelText(current?: ProficiencyLevel | null, target?: ProficiencyLevel | null) {
  if (!current || !target) return '';
  return `${PROFICIENCY_META[current]?.label ?? current} → ${PROFICIENCY_META[target]?.label ?? target}`;
}
