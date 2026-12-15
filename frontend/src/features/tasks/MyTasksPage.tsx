import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useMemo } from 'react';
import { Progress, Select, Space } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { EyeOutlined, FormOutlined } from '@ant-design/icons';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import { apiRequest } from '@/shared/api/http';
import type { AssessmentSource, AssessmentTaskStatus, GroupedMyTaskParticipantDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { ASSESSMENT_SOURCE_META, TASK_STATUS_META, getRoleLabel, getSourceMeta } from '@/shared/utils/labels';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

export default function MyTasksPage() {
  const defaults = useMemo(() => ({ source: '', status: '' }), []);
  const [listState, setListState] = useListQueryState('/tasks', defaults);
  const source = (listState.source || undefined) as AssessmentSource | undefined;
  const status = (listState.status || undefined) as AssessmentTaskStatus | undefined;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['my-tasks-grouped', { source, status }],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (source) qs.set('source', source);
      if (status) qs.set('status', status);
      const q = qs.toString();
      return apiRequest<GroupedMyTaskParticipantDto[]>(`/assessment-tasks/my-grouped${q ? `?${q}` : ''}`);
    },
  });

  return (
    <div className="th-list-page">
      <WorkspacePageHeader
        title="Nhiệm vụ đánh giá của tôi"
        subtitle="Danh sách gộp theo từng nhân sự và kỳ đánh giá. Chọn nhân sự để mở màn đánh giá hợp nhất."
      />

      <div className="th-filter-bar">
        <Select
          placeholder="Nguồn đánh giá"
          allowClear
          style={{ width: 240 }}
          value={source}
          onChange={(v) => setListState({ source: v ?? '' })}
          options={Object.entries(ASSESSMENT_SOURCE_META).map(([k, v]) => ({ value: k, label: v.label }))}
        />
        <Select
          placeholder="Trạng thái phiếu"
          allowClear
          style={{ width: 200 }}
          value={status}
          onChange={(v) => setListState({ status: v ?? '' })}
          options={Object.entries(TASK_STATUS_META)
            .filter(([k]) => k !== 'Superseded')
            .map(([k, v]) => ({ value: k, label: v.label }))}
        />
      </div>

      <section className="th-panel th-table-surface">
        <WorkspaceTable<GroupedMyTaskParticipantDto>
          rowKey="participantId"
          size="small"
          loading={isLoading}
          error={error}
          retry={() => refetch()}
          dataSource={data ?? []}
          scroll={{ x: 960 }}
          pagination={{ pageSize: 20 }}
          columns={[
            { title: 'Kỳ đánh giá', dataIndex: 'cycleName', render: (v: string) => <strong>{v}</strong> },
            {
              title: 'Nhân sự được đánh giá',
              render: (_, r) => `${r.employeeCode} — ${r.employeeName} (${r.employeeGrade})`,
            },
            {
              title: 'Nguồn đánh giá của bạn',
              render: (_, r) => (
                <Space size={4} wrap>
                  {r.sources.map((s) => (
                    <WorkspaceStatusPill key={s} tone={mapAntColorToTone(getSourceMeta(s).color)}>
                      {getSourceMeta(s).label}
                    </WorkspaceStatusPill>
                  ))}
                </Space>
              ),
            },
            {
              title: 'Vai trò nhân sự',
              render: (_, r) =>
                r.evaluateeRoles.length > 0 ? (
                  <Space size={4} wrap>
                    {r.evaluateeRoles.map((role) => (
                      <WorkspaceStatusPill key={role} tone="neutral">
                        {getRoleLabel(role)}
                      </WorkspaceStatusPill>
                    ))}
                  </Space>
                ) : (
                  '—'
                ),
            },
            {
              title: 'Tiến độ phiếu',
              width: 190,
              render: (_, r) => {
                const pct = r.totalTasks > 0 ? Math.round((r.submittedTasks / r.totalTasks) * 100) : 0;
                return (
                  <div style={{ minWidth: 140 }}>
                    <div style={{ fontSize: 12, marginBottom: 2 }}>
                      <strong>{r.submittedTasks}/{r.totalTasks}</strong> phiếu đã nộp
                    </div>
                    <Progress percent={pct} size="small" showInfo={false} strokeColor={pct === 100 ? '#149e50' : '#0754f7'} />
                  </div>
                );
              },
            },
            { title: 'Hạn nộp', dataIndex: 'earliestSubmissionEnd', width: 115, render: formatDate },
            {
              title: 'Thao tác',
              width: 90,
              render: (_, r) => (
                <WorkspaceActionIcon
                  title={r.pendingTasks > 0 ? 'Đánh giá' : 'Xem lại'}
                  icon={r.pendingTasks > 0 ? <FormOutlined /> : <EyeOutlined />}
                  to={`/tasks/participant/${r.participantId}`}
                  testId={`open-participant-tasks-${r.employeeCode}`}
                />
              ),
            },
          ]}
        />
      </section>
    </div>
  );
}
