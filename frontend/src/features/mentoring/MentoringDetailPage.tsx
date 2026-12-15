import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { ActionCell, DataTable, DateCell, ProgressCell, StatusBadge, sortText, sortDate, sortNumber } from '@/shared/list';
import { Button, Form, Input, List, Select, Skeleton, Space, Typography, Tabs } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { MentorAssignmentDetailDto } from '@/shared/types/api';
import { formatDate, formatDateTime, formatScore } from '@/shared/utils/format';
import { getGoalStatusMeta, getPlanStatusMeta } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';
import './mentoring.css';

export default function MentoringDetailPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isHead = Boolean(user?.capabilities.isHead);
  const qc = useQueryClient();
  const [fbForm] = Form.useForm();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['mentor-assignment', id],
    queryFn: () => apiRequest<MentorAssignmentDetailDto>(`/mentor-assignments/${id}`),
    enabled: Boolean(id),
  });

  const feedbackMutation = useMutation({
    mutationFn: (vals: { goalId?: string; content: string }) =>
      apiRequest('/feedbacks', {
        method: 'POST',
        body: { mentorAssignmentId: id, goalId: vals.goalId || null, content: vals.content },
      }),
    onSuccess: () => {
      message.success('Đã ghi nhận phản hồi mentoring.');
      fbForm.resetFields();
      qc.invalidateQueries({ queryKey: ['mentor-assignment', id] });
    },
    onError: (err) => handleApiFormError(err, fbForm),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (isError || !data) return <WorkspaceQueryError error={error} message="Không thể tải chi tiết mentoring." retry={() => refetch()} />;

  const { assignment, goals, feedbacks, canViewFeedbacks, canWriteFeedback } = data;

  const goalsContent = (
    <section className="th-panel">
      <div className="th-panel-header">
        <h2>Mục tiêu phát triển của {assignment.menteeName} ({goals.length})</h2>
      </div>
      <DataTable
        rowKey="id"
        unit="mục tiêu"
        dataSource={goals}
        emptyMessage={`${assignment.menteeName} chưa có mục tiêu phát triển.`}
        columns={[
          { title: 'Năng lực cần phát triển', sorter: sortText((r) => r.competency), dataIndex: 'competency', width: 300, render: (_, r) => r.competency || r.title },
          { title: 'Hạn hoàn thành', sorter: sortDate((r) => r.dueOn), dataIndex: 'dueOn', width: 140, align: 'center', render: (v: string) => <DateCell value={v} /> },
          { title: 'Tiến độ', sorter: sortNumber((r) => r.progress), dataIndex: 'progress', width: 170, render: (p: number, r) => <ProgressCell percent={p} overdue={r.isOverdue && r.status !== 'Completed'} /> },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 160,
            align: 'center',
            render: (st: string, r) => {
              const meta = getGoalStatusMeta(st);
              return <StatusBadge tone={r.isOverdue && st !== 'Completed' ? 'red' : mapAntColorToTone(meta.color)}>{r.isOverdue && st !== 'Completed' ? 'Quá hạn' : meta.label}</StatusBadge>;
            },
          },
          { title: 'Thao tác', key: 'actions', width: 130, render: (_, r) => <ActionCell name={r.competency || r.title} primary={{ key: 'view', label: 'Xem chi tiết', to: `/goals/${r.id}` }} /> },
        ]}
      />
    </section>
  );

  const feedbackContent = (
    <section className="th-panel">
      <div className="th-panel-header">
        <h2>Lịch sử phản hồi &amp; Trao đổi ({feedbacks.length})</h2>
      </div>
      {canWriteFeedback && (
        <Form form={fbForm} layout="vertical" onFinish={(v) => feedbackMutation.mutate(v)} style={{ marginBottom: 18 }}>
          <Form.Item name="goalId" label="Liên kết mục tiêu (tùy chọn)">
            <Select
              allowClear
              placeholder="Chọn mục tiêu liên quan"
              options={goals.map((g) => ({ value: g.id, label: g.title }))}
            />
          </Form.Item>
          <Form.Item name="content" label="Nội dung phản hồi" rules={[{ required: true, message: 'Nhập nội dung phản hồi.' }]}>
            <Input.TextArea rows={3} maxLength={4000} showCount placeholder="Ghi nhận trao đổi, góp ý, định hướng cho mentee..." />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={feedbackMutation.isPending}>
            Gửi phản hồi
          </Button>
        </Form>
      )}
      <div className="th-bounded-panel">
        <List
          dataSource={feedbacks}
          locale={{ emptyText: 'Chưa có phản hồi nào.' }}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={
                  <Space wrap>
                    <strong>{item.authorName}</strong>
                    <Typography.Text type="secondary">{formatDateTime(item.createdAt)}</Typography.Text>
                    {item.goalTitle && <WorkspaceStatusPill tone="blue">{item.goalTitle}</WorkspaceStatusPill>}
                  </Space>
                }
                description={<div style={{ whiteSpace: 'pre-wrap', color: '#101a30' }}>{item.content}</div>}
              />
            </List.Item>
          )}
        />
      </div>
    </section>
  );

  const overview = data.overview;
  const tagList = (label: string, items?: string[]) =>
    items && items.length > 0 ? (
      <>
        <dt>{label}</dt>
        <dd>{items.join(', ')}</dd>
      </>
    ) : null;

  const overviewContent = (
    <section className="th-panel">
      <dl className="th-kv">
        <dt>Vị trí</dt>
        <dd>{overview?.title} · {overview?.grade}</dd>
        {tagList('Năng lực đang phát triển', [...new Set(goals.map((g) => g.competency).filter((c): c is string => Boolean(c)))])}
        {tagList('Kỹ năng chuyên môn', overview?.skills)}
        {tagList('Ngoại ngữ', overview?.languages)}
        {tagList('Kỹ năng khác', overview?.otherSkills)}
        {tagList('Chứng chỉ', overview?.certificates)}
      </dl>
      {overview && !goals.length && !overview.skills.length && !overview.languages.length && !overview.otherSkills.length && !overview.certificates.length && (
        <p className="th-muted" style={{ marginTop: 12 }}>Chưa có năng lực đang phát triển, kỹ năng, ngoại ngữ hoặc chứng chỉ nào được ghi nhận.</p>
      )}
    </section>
  );

  const resultsContent = (
    <section className="th-panel">
      <DataTable
        rowKey="resultId"
        unit="kết quả"
        dataSource={data.results ?? []}
        emptyMessage={`${assignment.menteeName} chưa có kết quả đánh giá nào được công bố.`}
        columns={[
          { title: 'Kỳ đánh giá', dataIndex: 'cycleName', width: 180 },
          { title: 'Hiệu suất', sorter: sortNumber((r) => r.finalPerformance), dataIndex: 'finalPerformance', width: 110, align: 'center', render: (v?: number | null) => <span className="th-num">{formatScore(v)}</span> },
          { title: 'Tiềm năng', sorter: sortNumber((r) => r.finalPotential), dataIndex: 'finalPotential', width: 110, align: 'center', render: (v?: number | null) => <span className="th-num">{formatScore(v)}</span> },
          { title: 'Phân loại', dataIndex: 'boxName', width: 220, render: (v?: string | null) => v || '—' },
          { title: 'Nhận xét tổng hợp', dataIndex: 'summary', width: 320, ellipsis: true, render: (v?: string | null) => v || '—' },
        ]}
      />
    </section>
  );

  const plansContent = (
    <>
      <section className="th-panel" style={{ marginBottom: 18 }}>
        <div className="th-panel-header"><h2>Kế hoạch phát triển ({data.plans?.length ?? 0})</h2></div>
        <DataTable
          rowKey="id"
          unit="kế hoạch"
          dataSource={data.plans ?? []}
          emptyMessage={`${assignment.menteeName} chưa có kế hoạch phát triển.`}
          columns={[
            { title: 'Kế hoạch phát triển', sorter: sortText((r) => r.title), dataIndex: 'title', width: 300 },
            { title: 'Định hướng phát triển', dataIndex: 'careerDirection', width: 260, render: (v?: string | null) => v || '—' },
            { title: 'Hạn hoàn thành', sorter: sortDate((r) => r.dueOn), dataIndex: 'dueOn', width: 140, align: 'center', render: (v: string) => <DateCell value={v} /> },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              width: 180,
              align: 'center',
              render: (st: string) => {
                const meta = getPlanStatusMeta(st);
                return <StatusBadge tone={mapAntColorToTone(meta.color)}>{meta.label}</StatusBadge>;
              },
            },
            { title: 'Thao tác', key: 'actions', width: 130, render: (_, r) => <ActionCell name={r.title} primary={{ key: 'view', label: 'Xem chi tiết', to: `/plans/${r.id}` }} /> },
          ]}
        />
      </section>
      {goalsContent}
    </>
  );

  return (
    <div>
      <WorkspacePageHeader
        backTo="/mentoring"
        backLabel="Quay lại"
        breadcrumbs={
          isHead
            ? [{ label: 'Phát triển & báo cáo', to: '/reports?tab=mentoring' }, { label: assignment.menteeName }]
            : [{ label: 'Phối hợp' }, { label: 'Hướng dẫn (Mentoring)', to: '/mentoring' }, { label: assignment.menteeName }]
        }
        title={assignment.menteeName}
        subtitle={
          <>
            Người hướng dẫn: {assignment.mentorName} · {formatDate(assignment.startOn)} – {assignment.endOn ? formatDate(assignment.endOn) : 'hiện tại'}
            {!assignment.isActive && ' · Đã kết thúc'}
          </>
        }
      />

      <Tabs
        items={[
          { key: 'overview', label: 'Tổng quan năng lực', children: overviewContent },
          { key: 'results', label: 'Kết quả đánh giá', children: resultsContent },
          { key: 'plans', label: 'Kế hoạch & mục tiêu', children: plansContent },
          ...(canViewFeedbacks ? [{ key: 'feedback', label: 'Lịch sử hướng dẫn', children: feedbackContent }] : []),
        ]}
      />
    </div>
  );
}
