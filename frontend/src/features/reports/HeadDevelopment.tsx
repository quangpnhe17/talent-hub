import { useState, type ComponentType } from 'react';
import { AimOutlined, ArrowDownOutlined, ArrowUpOutlined, CalendarOutlined, CheckSquareOutlined, ClockCircleOutlined, TeamOutlined } from '@ant-design/icons';
import { Alert, Button, Empty, Progress, Select, Skeleton, Tabs } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import CycleTrendChart from '@/features/dashboard/CycleTrendChart';
import PlansPage from '@/features/idp/PlansPage';
import MentoringPage from '@/features/mentoring/MentoringPage';
import { apiRequest } from '@/shared/api/http';
import { ActionCell, DataTable, EmployeeCell, sortText } from '@/shared/list';
import type { DashboardDto } from '@/shared/types/api';
import './head-development.css';

const issues = {
  DecliningPerformance: 'Hiệu suất giảm 2 kỳ liên tiếp',
  MissingPlan: 'Chưa có IDP',
  OverdueGoals: 'Mục tiêu quá hạn',
  MissingMentor: 'Chưa có Mentor',
};

type Overview = {
  employeeCount: number;
  employeesWithPlan: number;
  employeesWithoutMentor: number;
  goalCount: number;
  completedGoals: number;
  overdueGoals: number;
  progress: { grade: string; goalCount: number; averageProgress: number }[];
  attention: { employeeId: string; name: string; grade: string; reason: keyof typeof issues; count: number; goalId?: string }[];
  previousCycleName?: string;
  improved: number;
  unchanged: number;
  declined: number;
};

const tabs = [
  { key: 'overview', label: 'Tổng quan' },
  { key: 'idp', label: 'IDP' },
  { key: 'mentoring', label: 'Mentoring' },
  { key: 'report', label: 'Báo cáo' },
];

function percent(count: number, total: number) {
  return total ? Math.round(count / total * 100) : 0;
}

export default function HeadDevelopment({ report: TalentReport }: {
  report: ComponentType<{ selectedCycleId?: string; embedded?: boolean }>;
}) {
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState<string>();
  const activeTab = tabs.find(({ key }) => key === params.get('tab'))?.key ?? 'overview';
  const setTab = (tab: string) => setParams(tab === 'overview' ? {} : { tab });
  const summary = useQuery({
    queryKey: ['dashboard', 'default'],
    queryFn: () => apiRequest<DashboardDto>('/dashboard'),
  });
  const cycles = summary.data?.availableCycles ?? [];
  const cycleId = selected ?? summary.data?.activeCycleId ?? undefined;
  const overview = useQuery({
    queryKey: ['development-overview', cycleId],
    queryFn: () => apiRequest<Overview>(`/reports/development${cycleId ? `?cycleId=${cycleId}` : ''}`),
    enabled: summary.isSuccess && activeTab === 'overview',
    staleTime: 0,
  });
  const data = overview.data;
  const selectedIndex = cycles.findIndex((cycle) => cycle.id === cycleId);
  const visibleCycles = new Set(cycles.slice(Math.max(0, selectedIndex)).map(({ id }) => id));
  const trends = (summary.data?.cycleTrends ?? []).filter((cycle) => visibleCycles.has(cycle.cycleId)).slice(-4);
  const movements = data ? [
    { label: 'Cải thiện', icon: <ArrowUpOutlined />, tone: 'green', count: data.improved },
    { label: 'Không đổi', icon: '=', tone: 'neutral', count: data.unchanged },
    { label: 'Suy giảm', icon: <ArrowDownOutlined />, tone: 'red', count: data.declined },
  ] : [];
  const compared = movements.reduce((sum, item) => sum + item.count, 0);
  const metrics = data ? [
    { label: 'Nhân viên có IDP', value: `${data.employeesWithPlan}/${data.employeeCount}`, suffix: `(${percent(data.employeesWithPlan, data.employeeCount)}%)`, icon: <AimOutlined />, tone: 'green' },
    { label: 'Mục tiêu hoàn thành', value: `${percent(data.completedGoals, data.goalCount)}%`, description: `${data.completedGoals}/${data.goalCount} mục tiêu`, icon: <CheckSquareOutlined />, tone: 'blue' },
    { label: 'Mục tiêu quá hạn', value: data.overdueGoals, description: `${percent(data.overdueGoals, data.goalCount)}% số mục tiêu`, icon: <ClockCircleOutlined />, tone: 'red' },
    { label: 'Chưa có Mentor', value: data.employeesWithoutMentor, description: `${percent(data.employeesWithoutMentor, data.employeeCount)}% tổng nhân sự`, icon: <TeamOutlined />, tone: 'purple' },
  ] : [];

  return (
    <div className="head-development">
      <header className="head-development-header">
        <div><h1>Phát triển &amp; báo cáo</h1><p>Theo dõi kế hoạch phát triển (IDP), tiến độ mentoring và các báo cáo tổng hợp của BU.</p></div>
        {cycles.length > 0 && <Select aria-label="Kỳ đánh giá" prefix={<CalendarOutlined />} value={cycleId}
          options={cycles.map(({ id, name }) => ({ value: id, label: name }))} onChange={setSelected} />}
      </header>
      <Tabs items={tabs} activeKey={activeTab} onChange={setTab} />
      {activeTab === 'idp' && <PlansPage embedded />}
      {activeTab === 'mentoring' && <MentoringPage embedded />}
      {activeTab === 'report' && <TalentReport selectedCycleId={cycleId} embedded />}
      {activeTab === 'overview' && (
        summary.isError || overview.isError ? <Alert type="error" message="Không thể tải tổng quan phát triển."
          action={<Button onClick={() => summary.isError ? summary.refetch() : overview.refetch()}>Thử lại</Button>} /> :
          !data ? <Skeleton active paragraph={{ rows: 8 }} /> : <>
            <div className="head-development-metrics">
              {metrics.map(({ label, value, suffix, description, icon, tone }) => (
                <section className="head-development-card head-development-metric" key={label}>
                  <span data-tone={tone} aria-hidden="true">{icon}</span>
                  <div><b>{label}</b><div><strong>{value}</strong> {suffix}</div>{description && <small>{description}</small>}</div>
                </section>
              ))}
            </div>
            <div className="head-development-row head-development-middle">
              <section className="head-development-card">
                <h2>Xu hướng Performance &amp; Potential (TB)</h2>
                <div className="head-development-trend"><CycleTrendChart trends={trends} /></div>
              </section>
              <section className="head-development-card">
                <h2>Biến động phân loại nhân tài</h2>
                {compared ? (
                  <div className="head-development-movements" aria-label={`So sánh tổng điểm hiệu suất và tiềm năng với kỳ ${data.previousCycleName}`}>
                    {movements.map(({ label, icon, tone, count }) => (
                      <div key={label} data-tone={tone}><strong><i>{icon}</i>{count}</strong><span>{label}</span><span>({percent(count, compared)}%)</span></div>
                    ))}
                  </div>
                ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có đủ kết quả ở hai kỳ để so sánh" />}
              </section>
            </div>
            <div className="head-development-row head-development-bottom">
              <section className="head-development-card">
                <h2>Tiến độ mục tiêu phát triển (IDP)</h2>
                {data.progress.length ? (
                  <ul className="head-development-progress" aria-label="Tiến độ trung bình theo cấp bậc">
                    {data.progress.map(({ grade, goalCount, averageProgress }) => (
                      <li key={grade} title={`${goalCount} mục tiêu`}>
                        <span>{grade}</span><Progress percent={Math.round(averageProgress)} showInfo={false} size={{ height: 20 }} strokeColor="#0871f5" />
                        <b>{Math.round(averageProgress)}%</b>
                      </li>
                    ))}
                  </ul>
                ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có mục tiêu liên kết với IDP" />}
              </section>
              <section className="head-development-card head-development-attention">
                <h2>Top nhân sự cần quan tâm</h2>
                {data.attention.length ? (
                  <DataTable<Overview['attention'][number]>
                    rowKey="employeeId"
                    pagination={false}
                    stickyFirst={false}
                    dataSource={data.attention}
                    columns={[
                      { title: 'Nhân viên', sorter: sortText((r) => r.name), dataIndex: 'name', render: (name: string, r, i) => <EmployeeCell name={name} subtitle={r.grade} to={`/employees/${r.employeeId}`} tone={i} /> },
                      { title: 'Vấn đề', dataIndex: 'reason', render: (reason: keyof typeof issues, r) => <>{issues[reason]}{reason === 'OverdueGoals' && ` (${r.count})`}</> },
                      {
                        title: 'Thao tác',
                        key: 'actions',
                        width: 130,
                        render: (_: unknown, r) => r.reason === 'MissingPlan'
                          ? <ActionCell name={r.name} primary={{ key: 'idp', label: 'Xem IDP', onClick: () => setTab('idp') }} />
                          : r.reason === 'MissingMentor'
                            ? <ActionCell name={r.name} primary={{ key: 'mentor', label: 'Mentoring', onClick: () => setTab('mentoring') }} />
                            : r.goalId
                              ? <ActionCell name={r.name} primary={{ key: 'goal', label: 'Xem mục tiêu', to: `/goals/${r.goalId}` }} />
                              : <ActionCell name={r.name} primary={{ key: 'emp', label: 'Xem hồ sơ', to: `/employees/${r.employeeId}` }} />,
                      },
                    ]}
                  />
                ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có nhân sự cần quan tâm" />}
              </section>
            </div>
          </>
      )}
    </div>
  );
}
