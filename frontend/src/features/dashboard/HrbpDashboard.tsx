import {
  AimOutlined,
  ArrowRightOutlined,
  CalendarOutlined,
  CheckOutlined,
  FolderOpenOutlined,
  FormOutlined,
  NotificationOutlined,
  RightOutlined,
  SolutionOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import { Empty, Select } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto, CycleStatus, DashboardDto, MentorAssignmentDto, PagedResult, ProjectDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getCycleStatusMeta } from '@/shared/utils/labels';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import './hrbp-dashboard.css';

const STEPS = ['Chuẩn bị', 'Thu thập đánh giá', 'Rà soát', 'Phê duyệt', 'Công bố'];
const STAGE_INDEX: Record<CycleStatus, number> = {
  Draft: 0,
  Open: 1,
  Reviewing: 2,
  Approved: 3,
  Published: 5,
  Closed: 5,
  Cancelled: -1,
};

function percent(value: number, total: number) {
  return total ? Math.round((value / total) * 100) : 0;
}

export default function HrbpDashboard({
  data,
  onCycleChange,
}: {
  data: DashboardDto;
  onCycleChange: (id: string) => void;
}) {
  const { data: activeProjects } = useQuery({
    queryKey: ['hrbp-dashboard-projects'],
    queryFn: () => apiRequest<PagedResult<ProjectDto>>('/projects?status=Active&pageSize=100'),
    staleTime: 30_000,
  });

  const { data: activeMentoring } = useQuery({
    queryKey: ['hrbp-dashboard-mentoring'],
    queryFn: () => apiRequest<PagedResult<MentorAssignmentDto>>('/mentor-assignments?activeOnly=true&pageSize=100'),
    staleTime: 30_000,
  });

  const { data: cyclesList } = useQuery({
    queryKey: ['hrbp-dashboard-cycles'],
    queryFn: () => apiRequest<PagedResult<CycleDto>>('/cycles?pageSize=20'),
    staleTime: 30_000,
  });

  const totalEmployees = data.totalActiveEmployees ?? 0;
  const activeProjectCount = data.activeProjectsCount ?? 0;
  const withoutMentor = data.employeesWithoutMentorCount ?? 0;
  const withMentor = Math.max(0, totalEmployees - withoutMentor);
  const mentoringPct = percent(withMentor, totalEmployees);

  const uniqueMentorCount = new Set((activeMentoring?.items ?? []).map((m) => m.mentorId)).size;
  const uniqueMenteeCount = activeMentoring ? new Set(activeMentoring.items.map((m) => m.menteeId)).size : withMentor;

  const selectedCycle = cyclesList?.items.find((c) => c.id === data.activeCycleId);
  const cycleStatus = data.activeCycleStatus;
  const cycleMeta = getCycleStatusMeta(cycleStatus);
  const currentStage = cycleStatus ? STAGE_INDEX[cycleStatus] : -1;

  const pendingRequiredTasks = Math.max(0, (data.activeCycleTotalTasks ?? 0) - (data.activeCycleSubmittedTasks ?? 0));
  const cyclesAwaitingPublish = (cyclesList?.items ?? []).filter((c) => c.status === 'Approved').length;

  const topProjects = [...(activeProjects?.items ?? [])]
    .sort((a, b) => b.activeMemberCount - a.activeMemberCount)
    .slice(0, 4);
  const assignedSum = (activeProjects?.items ?? []).reduce((sum, p) => sum + p.activeMemberCount, 0);
  const unassignedCount = Math.max(0, totalEmployees - assignedSum);
  const maxBar = Math.max(1, ...topProjects.map((p) => p.activeMemberCount), unassignedCount);

  const todos = [
    {
      label: 'Phiếu đánh giá chưa hoàn thành',
      count: pendingRequiredTasks,
      icon: <FormOutlined />,
      path: data.activeCycleId ? `/cycles/${data.activeCycleId}/progress` : '/cycles',
    },
    {
      label: 'Nhân viên chưa có Mentor',
      count: withoutMentor,
      icon: <UsergroupAddOutlined />,
      path: '/mentoring',
    },
    {
      label: 'Kỳ đánh giá chờ công bố',
      count: cyclesAwaitingPublish,
      icon: <NotificationOutlined />,
      path: '/cycles',
    },
    {
      label: 'Nhân viên chưa có IDP',
      count: data.employeesWithoutIdpCount ?? 0,
      icon: <AimOutlined />,
      path: '/plans',
    },
  ];

  return (
    <div className="hrbp-dashboard">
      <header className="hrbp-dashboard-header">
        <div>
          <h1>Tổng quan</h1>
          <p>Điều phối nhân sự và vận hành các quy trình đánh giá trong BU.</p>
        </div>
        {data.availableCycles.length > 0 && (
          <Select
            aria-label="Kỳ đánh giá"
            prefix={<CalendarOutlined style={{ color: '#0754f7' }} />}
            value={data.activeCycleId ?? undefined}
            onChange={onCycleChange}
            options={data.availableCycles.map((c) => ({ value: c.id, label: c.name }))}
          />
        )}
      </header>

      <div className="hrbp-kpi-grid">
        <Link to="/employees" className="hrbp-kpi-card th-metric-card">
          <span className="hrbp-kpi-icon" data-tone="blue" aria-hidden="true"><TeamOutlined /></span>
          <div className="hrbp-kpi-meta">
            <span>Tổng nhân sự</span>
            <strong>{totalEmployees}</strong>
          </div>
        </Link>
        <Link to="/projects" className="hrbp-kpi-card th-metric-card">
          <span className="hrbp-kpi-icon" data-tone="purple" aria-hidden="true"><FolderOpenOutlined /></span>
          <div className="hrbp-kpi-meta">
            <span>Dự án đang hoạt động</span>
            <strong>{activeProjectCount}</strong>
          </div>
        </Link>
        <Link to="/mentoring" className="hrbp-kpi-card th-metric-card">
          <span className="hrbp-kpi-icon" data-tone="green" aria-hidden="true"><SolutionOutlined /></span>
          <div className="hrbp-kpi-meta">
            <span>Mentor</span>
            <strong>{uniqueMentorCount}</strong>
          </div>
        </Link>
        <Link to="/mentoring" className="hrbp-kpi-card th-metric-card">
          <span className="hrbp-kpi-icon" data-tone="orange" aria-hidden="true"><UsergroupAddOutlined /></span>
          <div className="hrbp-kpi-meta">
            <span>Mentee</span>
            <strong>{uniqueMenteeCount}</strong>
          </div>
        </Link>
      </div>

      {data.activeCycleId && (
        <section className="hrbp-panel">
          <div className="hrbp-panel-top">
            <h2>Quy trình kỳ đánh giá {data.activeCycleName}</h2>
            <div className="hrbp-cycle-meta">
              {selectedCycle && (
                <span>
                  <CalendarOutlined style={{ marginRight: 6 }} />
                  {formatDate(selectedCycle.observationStart)} – {formatDate(selectedCycle.observationEnd)}
                </span>
              )}
              <WorkspaceStatusPill tone={mapAntColorToTone(cycleMeta.color)}>
                {cycleStatus === 'Open' ? 'Đang thu thập đánh giá' : cycleMeta.label}
              </WorkspaceStatusPill>
            </div>
          </div>

          {cycleStatus === 'Cancelled' ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Kỳ đánh giá đã bị hủy." />
          ) : (
            <ol className="hrbp-stepper">
              {STEPS.map((label, idx) => {
                const state = idx < currentStage ? 'done' : idx === currentStage ? 'current' : 'waiting';
                return (
                  <li key={label} data-step={state} aria-current={state === 'current' ? 'step' : undefined}>
                    <span className="hrbp-step-dot">{state === 'done' ? <CheckOutlined /> : idx + 1}</span>
                    <strong>{label}</strong>
                    <small>{state === 'done' ? 'Hoàn thành' : state === 'current' ? 'Đang thực hiện' : 'Chờ thực hiện'}</small>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}

      <div className="hrbp-bottom-grid">
        <section className="hrbp-panel">
          <div className="hrbp-panel-top">
            <h2>Phân bổ nhân sự theo dự án</h2>
          </div>
          {topProjects.length > 0 || unassignedCount > 0 ? (
            <div className="hrbp-project-bars">
              {topProjects.map((project) => (
                <div className="hrbp-project-bar-row" key={project.id}>
                  <Link to={`/projects/${project.id}`} className="hrbp-project-name" title={project.name}>
                    {project.name}
                  </Link>
                  <div className="hrbp-bar-track">
                    <div className="hrbp-bar-fill" style={{ width: `${Math.max(6, (project.activeMemberCount / maxBar) * 100)}%` }} />
                  </div>
                  <span className="hrbp-project-count">{project.activeMemberCount}</span>
                </div>
              ))}
              {unassignedCount > 0 && (
                <div className="hrbp-project-bar-row">
                  <span className="hrbp-project-name" style={{ color: '#64748b' }}>Chưa phân bổ</span>
                  <div className="hrbp-bar-track">
                    <div className="hrbp-bar-fill" data-tone="amber" style={{ width: `${Math.max(6, (unassignedCount / maxBar) * 100)}%` }} />
                  </div>
                  <span className="hrbp-project-count">{unassignedCount}</span>
                </div>
              )}
            </div>
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu phân bổ dự án" />
          )}
        </section>

        <section className="hrbp-panel">
          <div className="hrbp-panel-top">
            <h2>Tình trạng Mentoring</h2>
          </div>
          <div className="hrbp-donut-wrap">
            <div
              className="hrbp-donut"
              style={{
                background: totalEmployees
                  ? `conic-gradient(#1d5cd6 0% ${mentoringPct}%, #fbbf24 ${mentoringPct}% 100%)`
                  : '#e8eef7',
              }}
            >
              <div className="hrbp-donut-hole">
                <strong>{mentoringPct}%</strong>
                <span>Đã phân công</span>
              </div>
            </div>
            <div className="hrbp-donut-legend">
              <div><i style={{ background: '#1d5cd6' }} /><span>Có Mentor: <strong>{withMentor}</strong></span></div>
              <div><i style={{ background: '#fbbf24' }} /><span>Chưa có Mentor: <strong>{withoutMentor}</strong></span></div>
            </div>
          </div>
        </section>

        <section className="hrbp-panel">
          <div className="hrbp-panel-top">
            <h2>Công việc cần xử lý</h2>
            <Link to="/cycles" style={{ color: '#0754f7', fontWeight: 600, fontSize: 14 }}>
              Xem tất cả <ArrowRightOutlined />
            </Link>
          </div>
          <ul className="hrbp-todo-list">
            {todos.map((item) => (
              <li key={item.label}>
                <Link to={item.path}>
                  <span className="hrbp-todo-icon" aria-hidden="true">{item.icon}</span>
                  <span style={{ fontWeight: 500 }}>{item.label}</span>
                  <span className="hrbp-todo-count" data-zero={item.count === 0}>{item.count}</span>
                  <RightOutlined style={{ color: '#94a3b8', fontSize: 12 }} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
