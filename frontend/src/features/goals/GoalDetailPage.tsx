import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState } from 'react';
import {
  Alert,
  Button,
  Descriptions,
  Form,
  Input,
  InputNumber,
  List,
  Modal,
  Progress,
  Select,
  Skeleton,
  Space,
  Steps,
  Typography,
  Upload,
  Tabs,
  Tag,
} from 'antd';
import { DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { apiDownload, apiRequest } from '@/shared/api/http';
import type { EvidenceKind, GoalDetailDto, GoalStatus } from '@/shared/types/api';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import { EVIDENCE_KIND_META, getGoalStatusMeta } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';
import { COMPETENCY_TYPE_META, competencyLevelText } from '@/shared/utils/competency';

const STEP_INDEX: Record<GoalStatus, number> = {
  Draft: 0,
  Pending: 1,
  InProgress: 2,
  InReview: 3,
  Completed: 4,
  Cancelled: 4,
};

export default function GoalDetailPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const qc = useQueryClient();

  const [reasonModal, setReasonModal] = useState<{ action: 'return' | 'request-changes' | 'cancel'; title: string } | null>(null);
  const [reasonForm] = Form.useForm();
  const [updateForm] = Form.useForm();
  const [evForm] = Form.useForm();
  const [uploading, setUploading] = useState(false);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['goal', id],
    queryFn: () => apiRequest<GoalDetailDto>(`/goals/${id}`),
    enabled: Boolean(id),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['goal', id] });
    qc.invalidateQueries({ queryKey: ['goals'] });
    qc.invalidateQueries({ queryKey: ['plans'] });
  };

  const stateActionMutation = useMutation({
    mutationFn: ({ action, reason }: { action: string; reason?: string }) =>
      apiRequest(`/goals/${id}/${action}`, {
        method: 'POST',
        body: reason !== undefined ? { reason } : undefined,
        ifMatch: data?.goal.rowVersion,
      }),
    onSuccess: () => {
      message.success('Cập nhật trạng thái mục tiêu thành công.');
      setReasonModal(null);
      reasonForm.resetFields();
      invalidate();
    },
    onError: (err) => handleApiFormError(err, reasonForm),
  });

  const progressMutation = useMutation({
    mutationFn: (vals: { progress: number; note: string }) =>
      apiRequest(`/goals/${id}/updates`, {
        method: 'POST',
        body: vals,
        ifMatch: data?.goal.rowVersion,
      }),
    onSuccess: () => {
      message.success('Đã cập nhật tiến độ.');
      updateForm.resetFields();
      invalidate();
    },
    onError: (err) => handleApiFormError(err, updateForm),
  });

  const evidenceJsonMutation = useMutation({
    mutationFn: (vals: { kind: EvidenceKind; content: string }) =>
      apiRequest(`/goals/${id}/evidences`, {
        method: 'POST',
        body: vals,
      }),
    onSuccess: () => {
      message.success('Đã thêm minh chứng.');
      evForm.resetFields();
      invalidate();
    },
    onError: (err) => handleApiFormError(err, evForm),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 10 }} />;
  if (isError || !data) return <WorkspaceQueryError error={error} message="Không thể tải chi tiết mục tiêu." retry={() => refetch()} />;

  const { goal, updates, evidences, feedbacks, canViewFeedbacks, isOwner, isCurrentMentor, hasCurrentMentor } = data;
  const isCreator = user?.employeeId === goal.createdById;
  const canConfirmOrReturn =
    goal.status === 'Pending' &&
    !isCreator &&
    ((goal.createdById === goal.employeeId && isCurrentMentor) || (goal.createdById !== goal.employeeId && isOwner));

  const isTerminal = goal.status === 'Completed' || goal.status === 'Cancelled';
  const statusMeta = getGoalStatusMeta(goal.status);

  const overviewContent = (
    <section className="th-panel">
      <Steps
        size="small"
        current={STEP_INDEX[goal.status]}
        status={goal.status === 'Cancelled' ? 'error' : goal.status === 'Completed' ? 'finish' : 'process'}
        items={[
          { title: 'Bản nháp' },
          { title: 'Chờ xác nhận' },
          { title: 'Đang thực hiện' },
          { title: 'Chờ nghiệm thu' },
          { title: goal.status === 'Cancelled' ? 'Đã hủy' : 'Hoàn thành' },
        ]}
        style={{ marginBottom: 18 }}
      />

      <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
        <Descriptions.Item label="Năng lực cần phát triển" span={2}>
          <strong>{goal.competency}</strong>
          {COMPETENCY_TYPE_META[goal.competencyType] && (
            <Tag color={COMPETENCY_TYPE_META[goal.competencyType].color} style={{ marginInlineStart: 8 }}>
              {COMPETENCY_TYPE_META[goal.competencyType].label}
            </Tag>
          )}
        </Descriptions.Item>
        <Descriptions.Item label="Mức năng lực">{competencyLevelText(goal.currentLevel, goal.targetLevel)}</Descriptions.Item>
        <Descriptions.Item label="Hoạt động thực hành" span={3}>{goal.title}</Descriptions.Item>
        <Descriptions.Item label="Nhân sự">{goal.employeeCode} — {goal.employeeName}</Descriptions.Item>
        <Descriptions.Item label="Người tạo">{goal.createdByName}</Descriptions.Item>
        <Descriptions.Item label="Tiến độ"><Progress percent={goal.progress} size="small" strokeColor="#0754f7" style={{ width: 150, margin: 0 }} /></Descriptions.Item>
        <Descriptions.Item label="Ngày bắt đầu">{formatDate(goal.startOn)}</Descriptions.Item>
        <Descriptions.Item label="Hạn hoàn thành">{formatDate(goal.dueOn)}</Descriptions.Item>
        <Descriptions.Item label="Trạng thái">
          <WorkspaceStatusPill tone={mapAntColorToTone(statusMeta.color)}>{statusMeta.label}</WorkspaceStatusPill>
        </Descriptions.Item>
        <Descriptions.Item label="Mô tả" span={3}><div style={{ whiteSpace: 'pre-wrap' }}>{goal.description}</div></Descriptions.Item>
        <Descriptions.Item label="Tiêu chí hoàn thành" span={3}><div style={{ whiteSpace: 'pre-wrap' }}>{goal.successCriteria}</div></Descriptions.Item>
        {goal.returnReason && (
          <Descriptions.Item label="Lý do trả về / yêu cầu sửa" span={3}>{goal.returnReason}</Descriptions.Item>
        )}
        {goal.cancelReason && (
          <Descriptions.Item label="Lý do hủy" span={3}>{goal.cancelReason}</Descriptions.Item>
        )}
      </Descriptions>
    </section>
  );

  const progressContent = (
    <>
      {goal.status === 'InProgress' && isOwner && (
        <div className="th-responsive-grid">
          <section className="th-panel">
            <div className="th-panel-header"><h2>Cập nhật tiến độ</h2></div>
            <Form form={updateForm} layout="vertical" initialValues={{ progress: goal.progress }} onFinish={(v) => progressMutation.mutate(v)}>
              <Form.Item name="progress" label="Tiến độ (%)" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item name="note" label="Ghi chú tiến độ (bắt buộc)" rules={[{ required: true, message: 'Nhập ghi chú.' }]}>
                <Input.TextArea rows={2} />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={progressMutation.isPending}>
                Lưu tiến độ
              </Button>
            </Form>
          </section>

          <section className="th-panel">
            <div className="th-panel-header"><h2>Thêm minh chứng hoàn thành</h2></div>
            <Form form={evForm} layout="vertical" initialValues={{ kind: 'Link' }} onFinish={(v) => evidenceJsonMutation.mutate(v)}>
              <Form.Item name="kind" label="Loại minh chứng">
                <Select options={[{ value: 'Link', label: 'Đường dẫn tài liệu (HTTPS)' }, { value: 'Text', label: 'Ghi chú văn bản' }]} />
              </Form.Item>
              <Form.Item name="content" label="Nội dung hoặc đường dẫn" rules={[{ required: true, message: 'Nhập nội dung minh chứng.' }]}>
                <Input placeholder="https://..." />
              </Form.Item>
              <Space wrap>
                <Button htmlType="submit" loading={evidenceJsonMutation.isPending}>
                  Lưu minh chứng
                </Button>
                <Upload
                  showUploadList={false}
                  accept=".pdf,.png,.jpg,.jpeg"
                  customRequest={async ({ file }) => {
                    setUploading(true);
                    try {
                      const fd = new FormData();
                      fd.append('file', file as Blob);
                      await apiRequest(`/goals/${id}/evidences/upload`, { method: 'POST', body: fd });
                      message.success('Tải lên tệp minh chứng thành công.');
                      invalidate();
                    } catch (err) {
                      handleApiFormError(err);
                    } finally {
                      setUploading(false);
                    }
                  }}
                >
                  <Button icon={<UploadOutlined />} loading={uploading}>
                    Tải tệp (PDF/PNG/JPEG, ≤10MB)
                  </Button>
                </Upload>
              </Space>
            </Form>
          </section>
        </div>
      )}

      <div className="th-responsive-grid">
        <section className="th-panel">
          <div className="th-panel-header"><h2>Lịch sử cập nhật tiến độ ({updates.length})</h2></div>
          <div className="th-bounded-panel">
            <List
              dataSource={updates}
              locale={{ emptyText: 'Chưa có cập nhật.' }}
              renderItem={(u) => (
                <List.Item>
                  <List.Item.Meta
                    title={<Space><WorkspaceStatusPill tone="blue">{u.progress}%</WorkspaceStatusPill><strong>{u.authorName}</strong><Typography.Text type="secondary">{formatDateTime(u.createdAt)}</Typography.Text></Space>}
                    description={u.note}
                  />
                </List.Item>
              )}
            />
          </div>
        </section>

        <section className="th-panel">
          <div className="th-panel-header"><h2>Minh chứng ({evidences.length})</h2></div>
          <div className="th-bounded-panel">
            <List
              dataSource={evidences}
              locale={{ emptyText: 'Chưa có minh chứng.' }}
              renderItem={(e) => (
                <List.Item
                  actions={
                    e.kind === 'File'
                      ? [
                          <Button
                            key="dl"
                            size="small"
                            icon={<DownloadOutlined />}
                            onClick={() => apiDownload(`/evidences/${e.id}/download`, e.fileName || 'evidence')}
                          >
                            Tải xuống
                          </Button>,
                        ]
                      : undefined
                  }
                >
                  <List.Item.Meta
                    title={<Space><WorkspaceStatusPill tone={mapAntColorToTone(EVIDENCE_KIND_META[e.kind]?.color)}>{EVIDENCE_KIND_META[e.kind]?.label ?? e.kind}</WorkspaceStatusPill><span>{e.fileName || e.authorName}</span><Typography.Text type="secondary">{formatDateTime(e.createdAt)}</Typography.Text></Space>}
                    description={
                      e.kind === 'Link' && e.content ? (
                        <a href={e.content} target="_blank" rel="noopener noreferrer">{e.content}</a>
                      ) : e.kind === 'Text' ? (
                        e.content
                      ) : (
                        `${e.contentType} (${Math.round((e.size ?? 0) / 1024)} KB)`
                      )
                    }
                  />
                </List.Item>
              )}
            />
          </div>
        </section>
      </div>
    </>
  );

  const feedbackContent = (
    <section className="th-panel">
      <div className="th-panel-header"><h2>Phản hồi liên quan ({feedbacks.length})</h2></div>
      <List
        dataSource={feedbacks}
        renderItem={(f) => (
          <List.Item>
            <List.Item.Meta
              title={<Space><strong>{f.authorName}</strong><Typography.Text type="secondary">{formatDateTime(f.createdAt)}</Typography.Text></Space>}
              description={<div style={{ whiteSpace: 'pre-wrap' }}>{f.content}</div>}
            />
          </List.Item>
        )}
      />
    </section>
  );

  return (
    <div>
      <WorkspacePageHeader
        backTo="/goals"
        backLabel="Mục tiêu phát triển"
        breadcrumbs={[
          { label: 'Mục tiêu phát triển', to: '/goals' },
          { label: goal.competency || goal.title },
        ]}
        title={goal.competency || goal.title}
        subtitle={
          <Space size={8} wrap>
            <WorkspaceStatusPill tone={mapAntColorToTone(statusMeta.color)}>{statusMeta.label}</WorkspaceStatusPill>
            {goal.isOverdue && <WorkspaceStatusPill tone="red">Quá hạn</WorkspaceStatusPill>}
            <span>{goal.employeeCode} — {goal.employeeName}</span>
          </Space>
        }
        actions={
          <>
            {goal.status === 'Draft' && isCreator && (
              <Button type="primary" onClick={() => stateActionMutation.mutate({ action: 'submit' })} loading={stateActionMutation.isPending}>
                Gửi xác nhận
              </Button>
            )}
            {canConfirmOrReturn && (
              <>
                <Button type="primary" onClick={() => stateActionMutation.mutate({ action: 'confirm' })} loading={stateActionMutation.isPending}>
                  Xác nhận mục tiêu
                </Button>
                <Button onClick={() => setReasonModal({ action: 'return', title: 'Trả về bản nháp' })}>
                  Trả về
                </Button>
              </>
            )}
            {goal.status === 'InProgress' && isOwner && (
              <Button
                type="primary"
                onClick={() => stateActionMutation.mutate({ action: 'request-review' })}
                loading={stateActionMutation.isPending}
                disabled={goal.progress < 100 || evidences.length === 0}
              >
                Gửi nghiệm thu
              </Button>
            )}
            {goal.status === 'InReview' && isCurrentMentor && (
              <>
                <Button type="primary" onClick={() => stateActionMutation.mutate({ action: 'complete' })} loading={stateActionMutation.isPending}>
                  Hoàn thành mục tiêu
                </Button>
                <Button onClick={() => setReasonModal({ action: 'request-changes', title: 'Yêu cầu chỉnh sửa' })}>
                  Yêu cầu sửa
                </Button>
              </>
            )}
            {!isTerminal && isCurrentMentor && (
              <Button danger onClick={() => setReasonModal({ action: 'cancel', title: 'Hủy mục tiêu' })}>
                Hủy mục tiêu
              </Button>
            )}
          </>
        }
      />

      {!hasCurrentMentor && !isTerminal && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Nhân sự hiện chưa có Mentor. Bạn vẫn có thể cập nhật tiến độ mục tiêu đang thực hiện nhưng cần được phân công Mentor để phê duyệt/nghiệm thu."
        />
      )}

      <Tabs items={[
        { key: 'overview', label: 'Tổng quan', children: overviewContent },
        { key: 'progress', label: 'Tiến độ & minh chứng', children: progressContent },
        ...(canViewFeedbacks && feedbacks.length > 0 ? [{ key: 'feedback', label: 'Phản hồi', children: feedbackContent }] : []),
      ]} />

      <Modal
        title={reasonModal?.title}
        open={Boolean(reasonModal)}
        onCancel={() => setReasonModal(null)}
        onOk={() => reasonForm.submit()}
        confirmLoading={stateActionMutation.isPending}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form
          form={reasonForm}
          layout="vertical"
          onFinish={(v) => reasonModal && stateActionMutation.mutate({ action: reasonModal.action, reason: v.reason })}
        >
          <Form.Item name="reason" label="Lý do" rules={[{ required: true, message: 'Vui lòng nhập lý do.' }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
