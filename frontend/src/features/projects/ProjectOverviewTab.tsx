import { Button, Space } from 'antd';
import { ArrowRightOutlined, CalendarOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import WorkspaceMetricCard from '@/shared/components/WorkspaceMetricCard';
import WorkspaceStatusPill from '@/shared/components/WorkspaceStatusPill';
import { EmployeeCell } from '@/shared/list';
import type { ProjectAssignmentDto, ProjectDto, ProjectRole } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { RoleTag } from '@/shared/components/RoleTag';
import { projectTypes } from './projectLabels';
import './project-detail.css';

const ROLE_COLOR: Record<ProjectRole, string> = { PM: '#22c55e', TL: '#60a5fa', Member: '#a78bfa' };
const PREVIEW = 3;

/** Tab Tổng quan: số liệu đếm theo phân công đang hiệu lực, không lấy số cố định. */
export default function ProjectOverviewTab({ project, assignments, canManage, canReadEmployee, onChangeHead, onViewAll }: {
  project: ProjectDto;
  assignments: ProjectAssignmentDto[];
  canManage: boolean;
  canReadEmployee: (employeeId: string) => boolean | null | undefined;
  onChangeHead: () => void;
  onViewAll: () => void;
}) {
  const active = assignments.filter((a) => a.isActive);
  const people = new Set(active.map((a) => a.employeeId)).size;
  const byRole = (r: ProjectRole) => active.filter((a) => a.role === r).length;
  const counts = { PM: byRole('PM'), TL: byRole('TL'), Member: byRole('Member') };
  const known = active.filter((a) => a.allocationPercent != null && !a.needsAllocationReview);
  const full = known.filter((a) => (a.allocationPercent ?? 0) >= 100).length;
  const partial = known.length - full;
  const unset = active.length - known.length;
  const avg = known.length ? Math.round(known.reduce((s, a) => s + (a.allocationPercent ?? 0), 0) / known.length) : 0;
  const pct = (n: number) => (active.length ? Math.round((100 * n) / active.length) : 0);

  let acc = 0;
  const stops = (['PM', 'TL', 'Member'] as const).map((r) => {
    const from = acc;
    acc += active.length ? (counts[r] / active.length) * 100 : 0;
    return `${ROLE_COLOR[r]} ${from}% ${acc}%`;
  });
  const donut = active.length ? `conic-gradient(${stops.join(',')})` : '#e3e9f3';
  const roleLabel = { PM: 'PM', TL: 'TL', Member: 'Member' } as const;

  const info: [string, React.ReactNode][] = [
    ['Mã dự án', <strong key="c">{project.code}</strong>],
    ['Loại dự án', projectTypes[project.type ?? 'Unclassified']],
    ['PM hiện tại', project.currentPmName || 'Chưa có'],
    ['TL hiện tại', project.currentTlName || 'Chưa có'],
    ['Khách hàng', '—'],
    ['Trạng thái', <WorkspaceStatusPill key="s" tone={project.status === 'Active' ? 'green' : 'blue'}>{project.status === 'Active' ? 'Đang hoạt động' : 'Đã đóng'}</WorkspaceStatusPill>],
    ['BU phụ trách', <Space key="h" size={8}><span>BU Head: {project.currentHeadName || 'Chưa gán'}</span>{canManage && <Button type="link" size="small" style={{ padding: 0, fontWeight: 600 }} onClick={onChangeHead}>{project.hasActiveHead ? 'Đổi Head' : 'Gán Head'}</Button>}</Space>],
    ['Thời gian', formatDate(project.startOn) + ' – ' + (project.endOn ? formatDate(project.endOn) : 'Hiện tại')],
    ['Mô tả', project.description || '—'],
  ];
  const preview = [...active].sort((a, b) => ['PM', 'TL', 'Member'].indexOf(a.role) - ['PM', 'TL', 'Member'].indexOf(b.role)).slice(0, PREVIEW);

  return (
    <div className="pd">
      <div className="pd-kpis">
        <WorkspaceMetricCard label="Tổng nhân sự" value={people} icon={<TeamOutlined />} tone="blue" />
        <WorkspaceMetricCard label="PM" value={counts.PM} icon={<UserOutlined />} tone="green" />
        <WorkspaceMetricCard label="TL" value={counts.TL} icon={<TeamOutlined />} tone="blue" />
        <WorkspaceMetricCard label="Member" value={counts.Member} icon={<TeamOutlined />} tone="purple" />
        <div className="th-panel pd-kpi-ring">
          <i style={{ background: `conic-gradient(var(--th-primary) ${avg}%, #e3e9f3 0)` }}><span /></i>
          <span><small>Phân bổ nguồn lực</small><strong className="th-num">{avg}%</strong></span>
        </div>
        <WorkspaceMetricCard label="Thời gian" value={<span className="pd-date">{formatDate(project.startOn)} – {project.endOn ? formatDate(project.endOn) : 'Hiện tại'}</span>} icon={<CalendarOutlined />} tone="blue" />
      </div>

      <div className="pd-grid">
        <section className="th-panel pd-info">
          <h2>Thông tin dự án</h2>
          <dl>{info.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>

        <div className="pd-side">
          <section className="th-panel">
            <h2>Cơ cấu nhân sự</h2>
            <div className="pd-donut-wrap">
              <div className="pd-donut" style={{ background: donut }}><div><b>{active.length}</b><small>Nhân sự</small></div></div>
              <ul>{(['PM', 'TL', 'Member'] as const).map((r) => <li key={r}><i style={{ background: ROLE_COLOR[r] }} />{roleLabel[r]} ({counts[r]})<b className="th-num">{pct(counts[r])}%</b></li>)}</ul>
            </div>
          </section>
          <section className="th-panel">
            <h2>Tình trạng phân bổ</h2>
            {([['Đã phân bổ', full, '#16a34a'], ['Phân bổ một phần', partial, 'var(--th-primary)'], ['Chưa phân bổ', unset, '#dc2626']] as const).map(([label, n, color]) => (
              <div className="pd-alloc" key={label}>
                <div><span>{label}</span><b className="th-num">{n} <small>{pct(n)}%</small></b></div>
                <span className="pd-bar"><i style={{ width: pct(n) + '%', background: color }} /></span>
              </div>
            ))}
          </section>
          <section className="th-panel pd-members">
            <h2>Nhân sự tham gia ({active.length})</h2>
            <div className="pd-mrow pd-mhead"><span>Nhân sự</span><span>Vai trò</span><span>Phân bổ</span><span>Thời gian tham gia</span></div>
            {preview.map((a) => (
              <div className="pd-mrow" key={a.id}>
                <EmployeeCell name={a.employeeName} to={canReadEmployee(a.employeeId) ? '/employees/' + a.employeeId : undefined} />
                <span><RoleTag kind="project" role={a.role} /></span>
                <span className="th-num">{a.allocationPercent != null && !a.needsAllocationReview ? a.allocationPercent + '%' : 'Cần xác nhận'}</span>
                <span className="th-num">{formatDate(a.startOn)} – {a.endOn ? formatDate(a.endOn) : 'Hiện tại'}</span>
              </div>
            ))}
            {active.length === 0 && <div className="pd-empty">Dự án chưa có nhân sự đang tham gia.</div>}
            {active.length > PREVIEW && (
              <div className="pd-more"><span>Và {active.length - PREVIEW} thành viên khác</span><Button type="link" onClick={onViewAll}>Xem danh sách <ArrowRightOutlined /></Button></div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
