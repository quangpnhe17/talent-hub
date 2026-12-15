import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import WorkspaceTable from '@/shared/components/WorkspaceTable';
import { Button, Descriptions, Form, Input, List, Progress, Select, Skeleton, Space, Typography, Tabs } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { MentorAssignmentDetailDto } from '@/shared/types/api';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { getGoalStatusMeta } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';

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
      <WorkspaceTable
        rowKey="id"
        size="small"
        pagination={false}
        dataSource={goals}
        columns={[
          {
            title: "Năng lực cần phát triển",
            render: (_, r) => (
              <>
                <Link to={`/goals/${r.id}`} style={{ color: "#0648d0", fontWeight: 600 }}>{r.competency || r.title}</Link>
                {r.competency && <div style={{ color: "#64748b", fontSize: 12 }}>Hoạt động: {r.title}</div>}
              </>
            ),
          },
          { title: 'Hạn hoàn thành', dataIndex: 'dueOn', width: 125, render: formatDate },
          { title: 'Tiến độ', dataIndex: 'progress', width: 150, render: (p: number) => <Progress percent={p} size="small" strokeColor="#0754f7" /> },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 185,
            render: (s: string, r) => {
              const meta = getGoalStatusMeta(s);
              return (
                <Space size={6}>
                  <WorkspaceStatusPill tone={mapAntColorToTone(meta.color)}>{meta.label}</WorkspaceStatusPill>
                  {r.isOverdue && <WorkspaceStatusPill tone="red">Quá hạn</WorkspaceStatusPill>}
                </Space>
              );
            },
          },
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

  return (
    <div>
      <WorkspacePageHeader
        backTo={isHead ? '/reports?tab=mentoring' : '/mentoring'}
        backLabel="Danh sách Mentoring"
        breadcrumbs={
          isHead
            ? [
                { label: 'Phát triển & báo cáo', to: '/reports?tab=mentoring' },
                { label: `${assignment.mentorName} → ${assignment.menteeName}` },
              ]
            : [
                { label: 'Mentoring', to: '/mentoring' },
                { label: `${assignment.mentorName} → ${assignment.menteeName}` },
              ]
        }
        title={`Mentoring: ${assignment.mentorName} → ${assignment.menteeName}`}
        subtitle={
          <Space size={8} wrap>
            <WorkspaceStatusPill tone={assignment.isActive ? 'blue' : 'neutral'}>
              {assignment.isActive ? 'Đang hiệu lực' : 'Đã kết thúc'}
            </WorkspaceStatusPill>
            <span>{formatDate(assignment.startOn)} → {assignment.endOn ? formatDate(assignment.endOn) : 'Hiện tại'}</span>
          </Space>
        }
      />

      <section className="th-panel" style={{ marginBottom: 18 }}>
        <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
          <Descriptions.Item label="Mentor">{assignment.mentorCode} — {assignment.mentorName}</Descriptions.Item>
          <Descriptions.Item label="Mentee">{assignment.menteeCode} — {assignment.menteeName} ({assignment.menteeGrade})</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <WorkspaceStatusPill tone={assignment.isActive ? 'blue' : 'neutral'}>
              {assignment.isActive ? 'Đang hiệu lực' : 'Đã kết thúc'}
            </WorkspaceStatusPill>
          </Descriptions.Item>
          <Descriptions.Item label="Thời gian">
            {formatDate(assignment.startOn)} → {assignment.endOn ? formatDate(assignment.endOn) : 'Hiện tại'}
          </Descriptions.Item>
          <Descriptions.Item label="Lý do" span={2}>{assignment.reason}</Descriptions.Item>
        </Descriptions>
      </section>

      <Tabs items={[
        { key: 'goals', label: 'Mục tiêu phát triển', children: goalsContent },
        ...(canViewFeedbacks ? [{ key: 'feedback', label: 'Phản hồi', children: feedbackContent }] : []),
      ]} />
    </div>
  );
}
