import { Tooltip } from 'antd';

/**
 * Hiển thị vai trò thống nhất toàn hệ thống: tag viết tắt, rê chuột ra tên đầy đủ.
 * Bốn loại KHÔNG được gộp vì khác ý nghĩa nghiệp vụ:
 * - system:   vai trò hệ thống/tài khoản (HEAD, HRBP, SYSADMIN, EMPLOYEE)
 * - project:  vai trò trong dự án (PM, TL, MEMBER)
 * - position: vị trí chuyên môn (DEV, TEST, BA)
 * - source:   nguồn đánh giá của phiếu (PM, TL, HEAD, MENTOR, SELF)
 * - mentoring: quan hệ hướng dẫn (MENTOR, MENTEE)
 * Chỉ là lớp hiển thị: không đổi enum/API; giá trị lạ vẫn hiện nguyên văn.
 */
export type RoleKind = 'system' | 'project' | 'position' | 'source' | 'mentoring';

const C: Record<RoleKind, Record<string, [string, string]>> = {
  system: {
    sysadmin: ['SYSADMIN', 'Quản trị hệ thống'],
    head: ['HEAD', 'Trưởng phòng ban (BU Head)'],
    hrbp: ['HRBP', 'Nhân sự (HRBP)'],
    employee: ['EMPLOYEE', 'Nhân viên'],
  },
  project: {
    pm: ['PM', 'Quản lý dự án (Project Manager)'],
    tl: ['TL', 'Trưởng nhóm kỹ thuật (Team Leader)'],
    member: ['MEMBER', 'Thành viên dự án'],
  },
  position: {
    dev: ['DEV', 'Lập trình viên (Developer)'],
    developer: ['DEV', 'Lập trình viên (Developer)'],
    test: ['TEST', 'Kiểm thử (Tester)'],
    tester: ['TEST', 'Kiểm thử (Tester)'],
    qa: ['TEST', 'Kiểm thử (QA)'],
    ba: ['BA', 'Phân tích nghiệp vụ (Business Analyst)'],
  },
  source: {
    pm: ['PM', 'Đánh giá từ Quản lý dự án (PM)'],
    tl: ['TL', 'Đánh giá từ Trưởng nhóm kỹ thuật (TL)'],
    head: ['HEAD', 'Đánh giá từ Trưởng phòng ban (BU Head)'],
    mentor: ['MENTOR', 'Đánh giá từ Người hướng dẫn (Mentor)'],
    self: ['SELF', 'Tự đánh giá'],
  },
  mentoring: {
    mentor: ['MENTOR', 'Người hướng dẫn (Mentor)'],
    mentee: ['MENTEE', 'Người được hướng dẫn (Mentee)'],
  },
};

/** Mã viết tắt + tên đầy đủ của một vai trò. */
export function roleInfo(kind: RoleKind, role: string): { code: string; full: string } {
  const hit = C[kind][String(role).toLowerCase()];
  return hit ? { code: hit[0], full: hit[1] } : { code: String(role).toUpperCase(), full: String(role) };
}

export function RoleTag({ kind, role }: { kind: RoleKind; role: string }) {
  const { code, full } = roleInfo(kind, role);
  return (
    <Tooltip title={full}>
      <span className="th-role-tag" data-kind={kind} data-role={code.toLowerCase()} tabIndex={0} aria-label={full}>{code}</span>
    </Tooltip>
  );
}

/** Nhiều vai trò trên một hàng ngang, không xuống dòng; vượt `max` thì gom "+N" (rê chuột xem phần còn lại). */
export function RoleTagGroup({ kind, roles, max = 4, empty = '—' }: { kind: RoleKind; roles?: readonly string[] | null; max?: number; empty?: string }) {
  const list = [...new Set(roles ?? [])];
  if (!list.length) return <span className="th-cell-sub">{empty}</span>;
  const shown = list.slice(0, max);
  const rest = list.slice(max);
  return (
    <span className="th-role-group">
      {shown.map((r) => <RoleTag key={r} kind={kind} role={r} />)}
      {rest.length > 0 && (
        <Tooltip title={rest.map((r) => roleInfo(kind, r).full).join(', ')}>
          <span className="th-role-tag th-role-more" data-kind={kind}>+{rest.length}</span>
        </Tooltip>
      )}
    </span>
  );
}

/** Mã viết tắt dạng chữ, dùng ở nơi không chèn được component (chuỗi, tiêu đề, nhãn bộ lọc). */
export const roleCode = (kind: RoleKind, role: string) => roleInfo(kind, role).code;
