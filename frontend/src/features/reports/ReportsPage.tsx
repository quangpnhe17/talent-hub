import { DataTable, FilterBar, FilterField, PageHeader, SelectFilter, sortNumber } from '@/shared/list';
import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspaceMetricCard from '@/shared/components/WorkspaceMetricCard';
import { useState } from 'react';
import { Alert, Select, Skeleton } from 'antd';
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiRequest } from '@/shared/api/http';
import type { CycleDto, PagedResult, ProjectDto, TalentReportDto } from '@/shared/types/api';
import { formatPercent, formatScore } from '@/shared/utils/format';
import { GRADE_OPTIONS, getCycleStatusMeta } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';
import HeadDevelopment from './HeadDevelopment';

export default function ReportsPage() {
  const { user } = useAuth();
  return user?.capabilities.isHead ? <HeadDevelopment report={TalentReport} /> : <TalentReport />;
}

function TalentReport({ selectedCycleId, embedded = false }: { selectedCycleId?: string; embedded?: boolean }) {
  const [localCycleId, setCycleId] = useState<string | undefined>();
  const [grade, setGrade] = useState<string | undefined>();
  const [projectId, setProjectId] = useState<string | undefined>();

  const { data: cycles } = useQuery({
    queryKey: ['cycles-all-report'],
    queryFn: () => apiRequest<PagedResult<CycleDto>>('/cycles?pageSize=50'),
    enabled: !embedded,
  });

  const { data: projects } = useQuery({
    queryKey: ['projects-all-report'],
    queryFn: () => apiRequest<PagedResult<ProjectDto>>('/projects?pageSize=100'),
  });

  const preferred = cycles?.items.find((c) => c.status === 'Published' || c.status === 'Closed' || c.status === 'Reviewing')
    ?? cycles?.items[0];
  const cycleId = embedded ? selectedCycleId : localCycleId ?? preferred?.id;

  const { data: report, isLoading, error, refetch } = useQuery({
    queryKey: ['talent-report', { cycleId, grade, projectId }],
    queryFn: () => {
      const qs = new URLSearchParams({ cycleId: cycleId! });
      if (grade) qs.set('grade', grade);
      if (projectId) qs.set('projectId', projectId);
      return apiRequest<TalentReportDto>(`/reports/talent?${qs.toString()}`);
    },
    enabled: Boolean(cycleId),
  });

  return (
    <div>
      {!embedded && (
        <PageHeader
          breadcrumbs={[{ label: 'Báo cáo' }, { label: 'Báo cáo nhân tài' }]}
          title="Báo cáo Nhân tài & Độ phủ Đánh giá"
          subtitle="Tổng hợp phân bổ 9-Box, độ phủ theo nguồn đánh giá và điểm trung bình theo cấp bậc."
        />
      )}

      <FilterBar onReset={() => { setGrade(undefined); setProjectId(undefined); }} dirty={Boolean(grade || projectId)}>
        {!embedded && (
          <FilterField label="Kỳ đánh giá">
            <Select
              placeholder="Chọn kỳ đánh giá"
              style={{ width: 280 }}
              value={cycleId}
              onChange={setCycleId}
              options={(cycles?.items ?? []).map((c) => ({ value: c.id, label: `${c.name} — ${getCycleStatusMeta(c.status).label}` }))}
            />
          </FilterField>
        )}
        <SelectFilter label="Cấp bậc" value={grade} onChange={(v) => setGrade(v || undefined)} options={GRADE_OPTIONS} />
        <SelectFilter label="Dự án" width={260} value={projectId} onChange={(v) => setProjectId(v || undefined)} options={(projects?.items ?? []).map((p) => ({ value: p.id, label: `${p.code} — ${p.name}` }))} />
      </FilterBar>

      {isLoading ? (
        <Skeleton active paragraph={{ rows: 10 }} />
      ) : error ? (
        <WorkspaceQueryError error={error} message="Không thể tải báo cáo của kỳ đánh giá." retry={() => refetch()} />
      ) : !report ? (
        <Alert type="info" showIcon message="Chọn một kỳ đánh giá để xem báo cáo." />
      ) : (
        <>
          <div className="th-metrics th-metrics-3">
            <WorkspaceMetricCard
              label="Đủ điều kiện / Loại trừ"
              value={`${report.eligibleCount} / ${report.excludedCount}`}
              description="Nhân sự tham gia kỳ đánh giá"
              icon={<TeamOutlined />}
              tone="blue"
            />
            <WorkspaceMetricCard
              label="Đủ dữ liệu 9-Box"
              value={report.sufficientCount}
              description="Đạt tối thiểu 70% cả 3 nguồn"
              icon={<CheckCircleOutlined />}
              tone="green"
            />
            <WorkspaceMetricCard
              label="Chưa đủ dữ liệu"
              value={report.insufficientCount}
              description="Cần bổ sung hoặc rà soát"
              icon={<ExclamationCircleOutlined />}
              tone={report.insufficientCount > 0 ? 'orange' : 'purple'}
            />
            <WorkspaceMetricCard
              label="Tỷ lệ đánh giá (PM)"
              value={formatPercent(report.avgPmCoverage)}
              description="Độ phủ trung bình nguồn PM"
              icon={<SolutionOutlined />}
              tone="blue"
            />
            <WorkspaceMetricCard
              label="Tỷ lệ đánh giá (TL)"
              value={formatPercent(report.avgTlCoverage)}
              description="Độ phủ trung bình nguồn TL"
              icon={<TeamOutlined />}
              tone="purple"
            />
            <WorkspaceMetricCard
              label="Tỷ lệ đánh giá (Mentor)"
              value={formatPercent(report.avgMentorCoverage)}
              description="Độ phủ trung bình nguồn Mentor"
              icon={<UserOutlined />}
              tone="green"
            />
          </div>

          <section className="th-panel" style={{ marginBottom: 18 }}>
            <div className="th-panel-header">
              <h2>Phân bổ theo 9-Box</h2>
            </div>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={report.boxDistribution.map((b) => ({ label: `Ô ${b.box}`, count: b.count, name: b.name }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Số nhân sự" fill="#0754f7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="th-panel">
            <div className="th-panel-header">
              <h2>Tổng hợp theo Cấp bậc</h2>
            </div>
            <DataTable
              rowKey="grade"
              pagination={false}
              emptyMessage="Chưa có dữ liệu cấp bậc cho kỳ này."
              dataSource={report.gradeBreakdown}
              columns={[
                { title: 'Cấp bậc', dataIndex: 'grade', width: 160 },
                { title: 'Tổng tham gia', sorter: sortNumber((r) => r.total), dataIndex: 'total', align: 'center' },
                { title: 'Đủ dữ liệu', sorter: sortNumber((r) => r.sufficient), dataIndex: 'sufficient', align: 'center' },
                { title: 'Thiếu dữ liệu', sorter: sortNumber((r) => r.insufficient), dataIndex: 'insufficient', align: 'center' },
                { title: 'TB Hiệu suất', sorter: sortNumber((r) => r.avgPerformance), dataIndex: 'avgPerformance', align: 'center', render: formatScore },
                { title: 'TB Tiềm năng', sorter: sortNumber((r) => r.avgPotential), dataIndex: 'avgPotential', align: 'center', render: formatScore },
              ]}
            />
          </section>
        </>
      )}
    </div>
  );
}
