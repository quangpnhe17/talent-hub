import { AimOutlined, CalendarOutlined, ClockCircleOutlined, FileSearchOutlined, RightOutlined, StarOutlined, TeamOutlined, UserDeleteOutlined, WarningOutlined } from '@ant-design/icons';
import { Empty, Progress, Select } from 'antd';
import { Link } from 'react-router-dom';
import CycleTrendChart from './CycleTrendChart';
import type { AssessmentSource, DashboardDto } from '@/shared/types/api';
import './head-dashboard.css';

const gradeColors = ['#57bce9', '#279bde', '#60c783', '#8f78d7', '#e5a954', '#5488d1', '#db85a7'];
const sourceNames: Record<AssessmentSource, string> = {
  PM: 'Project Manager',
  TL: 'Team Leader',
  Head: 'BU Head',
  Mentor: 'Mentor',
  Self: 'Self-assessment',
};

function percent(value: number, total: number) {
  return total ? Math.round(value / total * 100) : 0;
}

export default function HeadDashboard({ data, onCycleChange }: {
  data: DashboardDto;
  onCycleChange: (id: string) => void;
}) {
  const employeeCount = data.totalActiveEmployees ?? 0;
  const boxCount = (boxes: number[]) => data.nineBoxSummary.reduce((sum, box) =>
    boxes.includes(box.box) ? sum + box.count : sum, 0);
  const highPotential = boxCount([7, 8, 9]);
  const needsSupport = boxCount([1, 2, 4]);
  const resultsCycleId = data.latestPublishedCycleId;
  const resultsPath = resultsCycleId ? `/cycles/${resultsCycleId}/results` : '/cycles';
  const matrixPath = resultsCycleId ? `/cycles/${resultsCycleId}/nine-box` : '/cycles';
  const resultsCycleName = data.latestPublishedCycleName && resultsCycleId !== data.activeCycleId
    ? data.latestPublishedCycleName : undefined;
  const hasParticipantCounts = data.activeCycleEligibleParticipants != null;
  const completed = data.activeCycleCompletedParticipants ?? data.activeCycleSubmittedTasks ?? 0;
  const eligible = data.activeCycleEligibleParticipants ?? data.activeCycleTotalTasks ?? 0;
  const completedPercent = percent(completed, eligible);
  const gradeTotal = data.gradeDistribution.reduce((sum, item) => sum + item.count, 0);
  let offset = 0;
  const grades = data.gradeDistribution.filter(({ count }) => count > 0).map((item, index) => {
    const color = gradeColors[index % gradeColors.length];
    const start = offset;
    offset += item.count / gradeTotal * 100;
    return { ...item, color, segment: `${color} ${start}% ${offset}%` };
  });
  const selectedIndex = data.availableCycles.findIndex((cycle) => cycle.id === data.activeCycleId);
  const visibleCycles = new Set(data.availableCycles.slice(Math.max(0, selectedIndex)).map((cycle) => cycle.id));
  const trends = data.cycleTrends.filter((cycle) => visibleCycles.has(cycle.cycleId)).slice(-4);

  const metrics = [
    { label: 'Tổng nhân sự', count: employeeCount, description: `${data.activeProjectsCount ?? 0} dự án đang hoạt động`, icon: <TeamOutlined />, tone: 'blue', path: '/employees' },
    { label: 'Nhân tài tiềm năng cao', count: highPotential, description: `${percent(highPotential, employeeCount)}% tổng nhân sự`, icon: <StarOutlined />, tone: 'green', path: matrixPath },
    { label: 'Cần hỗ trợ phát triển', count: needsSupport, description: `${percent(needsSupport, employeeCount)}% tổng nhân sự`, icon: <WarningOutlined />, tone: 'orange', path: matrixPath },
    { label: 'Chờ phê duyệt', count: data.pendingApprovalCount ?? 0, description: 'Kết quả đánh giá', icon: <ClockCircleOutlined />, tone: 'purple', path: resultsPath },
  ];
  const actions = [
    { label: 'Kết quả cần rà soát', count: data.pendingReviewCount, icon: <FileSearchOutlined />, path: resultsPath },
    { label: 'Nhân viên thiếu dữ liệu đánh giá', count: data.insufficientDataCount, icon: <UserDeleteOutlined />, path: resultsPath },
    { label: 'Nhân viên chưa có Mentor', count: data.employeesWithoutMentorCount, icon: <TeamOutlined />, path: '/mentoring' },
    { label: 'Nhân viên chưa có IDP', count: data.employeesWithoutIdpCount, icon: <AimOutlined />, path: '/plans' },
  ];

  return (
    <div className="head-dashboard">
      <header className="head-dashboard-header">
        <div>
          <h1>Tổng quan BU</h1>
          <p>Cập nhật tình hình nhân sự, đánh giá và phát triển của Business Unit.</p>
        </div>
        {data.availableCycles.length > 0 && (
          <Select
            aria-label="Kỳ đánh giá"
            value={data.activeCycleId ?? undefined}
            onChange={onCycleChange}
            prefix={<CalendarOutlined />}
            options={data.availableCycles.map((cycle) => ({ value: cycle.id, label: cycle.name }))}
          />
        )}
      </header>
      {resultsCycleName && <p className="head-dashboard-results-cycle">Số liệu kết quả đánh giá từ kỳ {resultsCycleName}.</p>}
      <div className="head-dashboard-metrics">
        {metrics.map(({ label, count, description, icon, tone, path }) => (
          <Link key={label} to={path} className="head-dashboard-panel head-dashboard-metric">
            <span className="head-dashboard-metric-icon" data-tone={tone} aria-hidden="true">{icon}</span>
            <span><b>{label}</b><strong>{count}</strong><small>{description}</small></span>
          </Link>
        ))}
      </div>
      <div className="head-dashboard-row head-dashboard-middle">
        <section className="head-dashboard-panel">
          <h2>Phân bố cấp bậc nhân sự</h2>
          {grades.length ? (
            <div className="head-dashboard-grades">
              <div className="head-dashboard-donut" style={{ background: `conic-gradient(${grades.map((grade) => grade.segment).join(',')})` }}>
                <div><strong>{gradeTotal}</strong><span>nhân sự</span></div>
              </div>
              <ul>{grades.map(({ grade, count, color }) => (
                <li key={grade}><i style={{ background: color }} /><span>{grade}</span><b>{count}</b><span>({percent(count, gradeTotal)}%)</span></li>
              ))}</ul>
            </div>
          ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu cấp bậc" />}
        </section>
        <section className="head-dashboard-panel">
          <h2>Tiến độ kỳ đánh giá</h2>
          {data.activeCycleId ? (
            <>
              <div className="head-dashboard-completion">
                <span>{hasParticipantCounts ? 'Đã hoàn thành' : 'Phiếu bắt buộc đã nộp'}</span>
                <span><strong>{completed}/{eligible}</strong> {hasParticipantCounts ? 'nhân viên' : 'phiếu'} ({completedPercent}%)</span>
              </div>
              <Progress percent={completedPercent} showInfo={false} size={{ height: 22 }} strokeColor="#279e65" strokeLinecap="butt" />
            </>
          ) : <p className="head-dashboard-completion">Chưa có số liệu hoàn thành theo nhân viên.</p>}
          <div className="head-dashboard-sources">
            <h3>Tiến độ theo nguồn đánh giá</h3>
            {data.sourceProgress.length ? data.sourceProgress.map(({ source, submitted, total }) => {
              const value = percent(submitted, total);
              return (
                <div className="head-dashboard-source" key={source}>
                  <span>{sourceNames[source]}</span>
                  <Progress percent={value} showInfo={false} size={{ height: 15 }} strokeColor={{ from: '#477fe6', to: '#2865d1' }} strokeLinecap="butt" />
                  <b>{total ? `${value}%` : '—'}</b>
                </div>
              );
            }) : <p>Chưa có phiếu đánh giá.</p>}
          </div>
        </section>
      </div>
      <div className="head-dashboard-row head-dashboard-bottom">
        <section className="head-dashboard-panel">
          <h2>Công việc cần xử lý</h2>
          <ul className="head-dashboard-actions">{actions.map(({ label, icon, count, path }) => (
            <li key={label}>
              <Link to={path}><span aria-hidden="true">{icon}</span><span>{label}</span><b>{count ?? 0}</b><RightOutlined /></Link>
            </li>
          ))}</ul>
        </section>
        <section className="head-dashboard-panel">
          <h2>Xu hướng Performance &amp; Potential (TB)</h2>
          <div className="head-dashboard-trend"><CycleTrendChart trends={trends} /></div>
        </section>
      </div>
    </div>
  );
}
