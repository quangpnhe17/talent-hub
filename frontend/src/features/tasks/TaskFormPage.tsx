import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Descriptions,
  Input,
  Modal,
  Radio,
  Skeleton,
  Space,
  Tabs,
  Tag,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { AssessmentTaskDetailDto, ParticipantTasksBundleDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getRoleLabel, getSourceMeta, getTaskStatusMeta } from '@/shared/utils/labels';

export default function TaskFormPage() {
  const { id, participantId } = useParams<{ id?: string; participantId?: string }>();
  return <TaskFormContent id={id} participantId={participantId} />;
}

/** Xem/làm phiếu đánh giá của một nhân sự trong popup (không rời trang danh sách). */
export function TaskFormModal({ participantId, onClose }: { participantId?: string; onClose: () => void }) {
  return (
    <Modal open={Boolean(participantId)} onCancel={onClose} footer={null} width={960} destroyOnClose title="Phiếu đánh giá">
      {participantId && <TaskFormContent participantId={participantId} embedded />}
    </Modal>
  );
}

function TaskFormContent({
  id,
  participantId: routeParticipantId,
  embedded = false,
}: {
  id?: string;
  participantId?: string;
  embedded?: boolean;
}) {
  const [activeTaskId, setActiveTaskId] = useState<string | undefined>(id);

  // If navigated via legacy /tasks/:id, resolve its participantId first
  const singleTaskQuery = useQuery({
    queryKey: ['task', id],
    queryFn: () => apiRequest<AssessmentTaskDetailDto>(`/assessment-tasks/${id}`),
    enabled: Boolean(id && !routeParticipantId),
  });

  const resolvedParticipantId = routeParticipantId ?? singleTaskQuery.data?.task.participantId;

  const bundleQuery = useQuery({
    queryKey: ['participant-tasks-bundle', resolvedParticipantId],
    queryFn: () => apiRequest<ParticipantTasksBundleDto>(`/assessment-tasks/by-participant/${resolvedParticipantId}`),
    enabled: Boolean(resolvedParticipantId),
  });

  useEffect(() => {
    if (!bundleQuery.data?.tasks.length) return;
    if (id && bundleQuery.data.tasks.some((t) => t.task.id === id)) {
      setActiveTaskId(id);
    } else if (!activeTaskId || !bundleQuery.data.tasks.some((t) => t.task.id === activeTaskId)) {
      const firstPending = bundleQuery.data.tasks.find((t) => t.canEdit);
      setActiveTaskId(firstPending?.task.id ?? bundleQuery.data.tasks[0].task.id);
    }
  }, [bundleQuery.data, id, activeTaskId]);

  if (singleTaskQuery.isLoading || bundleQuery.isLoading) {
    return <Skeleton active paragraph={{ rows: 10 }} />;
  }

  // Fallback if HRBP/Head opens a single task they are NOT the evaluator of
  if (id && !routeParticipantId && singleTaskQuery.data && bundleQuery.isError) {
    const single = singleTaskQuery.data;
    return (
      <div>
        <WorkspacePageHeader
          backTo="/tasks"
          backLabel="Nhiệm vụ đánh giá"
          title={`Phiếu đánh giá — ${single.task.employeeName}`}
          subtitle={single.task.cycleName}
        />
        <SingleTaskPanel detail={single} onMutated={() => singleTaskQuery.refetch()} />
      </div>
    );
  }

  if (bundleQuery.isError || !bundleQuery.data) {
    return (
      <WorkspaceQueryError
        error={bundleQuery.error ?? singleTaskQuery.error}
        message="Không thể tải phiếu đánh giá hoặc bạn không có quyền truy cập."
        retry={() => {
          singleTaskQuery.refetch();
          bundleQuery.refetch();
        }}
      />
    );
  }

  const bundle = bundleQuery.data;
  const submittedCount = bundle.tasks.filter((t) => t.task.status === 'Submitted').length;

  const tabItems = bundle.tasks.map((item) => {
    const { task } = item;
    const axisTag =
      task.source === 'Self'
        ? 'Tự đánh giá'
        : task.source === 'Mentor'
        ? 'Potential'
        : 'Performance';
    const roleText = task.evaluateeRole ? ` · ${getRoleLabel(task.evaluateeRole)}` : '';
    const projText = task.projectName ? ` · ${task.projectName}` : '';
    const allocText = task.projectName && task.allocationPercent ? ` (${task.allocationPercent}%)` : '';
    const statusMeta = getTaskStatusMeta(task.status);

    return {
      key: task.id,
      label: (
        <Space size={6}>
          <span title={`${getSourceMeta(task.source).label}${projText}${roleText}${allocText}`}>
            <strong>{axisTag}</strong>
            {task.projectName ? ` · ${task.projectName}` : roleText}
          </span>
          <Tag color={statusMeta.color} style={{ margin: 0, fontSize: 11 }}>
            {statusMeta.label}
          </Tag>
        </Space>
      ),
      children: (
        <SingleTaskPanel
          key={`${task.id}-${task.rowVersion}`}
          detail={item}
          onMutated={() => {
            bundleQuery.refetch();
          }}
        />
      ),
    };
  });

  const subtitle = (
    <Space size={8} wrap>
      <span>{bundle.cycleName}</span>
      <span>·</span>
      <span>Hạn nộp: {formatDate(bundle.submissionEnd)}</span>
      <span>·</span>
      <WorkspaceStatusPill tone={submittedCount === bundle.tasks.length ? 'green' : 'blue'}>
        Đã nộp {submittedCount}/{bundle.tasks.length} phiếu
      </WorkspaceStatusPill>
    </Space>
  );

  return (
    <div>
      {embedded ? (
        <div style={{ marginBottom: 12 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>{`Đánh giá ${bundle.employeeName}`}</h2>
          <div style={{ color: '#64748b', marginTop: 4 }}>{subtitle}</div>
        </div>
      ) : (
        <WorkspacePageHeader
          backTo="/tasks"
          backLabel="Nhiệm vụ đánh giá"
          breadcrumbs={[
            { label: 'Nhiệm vụ đánh giá', to: '/tasks' },
            { label: `${bundle.employeeName} (${bundle.employeeCode})` },
          ]}
          title={`Đánh giá nhân sự — ${bundle.employeeName} (${bundle.employeeCode})`}
          subtitle={subtitle}
        />
      )}

      <section className="th-panel">
        <Tabs
          activeKey={activeTaskId}
          onChange={setActiveTaskId}
          items={tabItems}
          type="card"
        />
      </section>
    </div>
  );
}

function SingleTaskPanel({
  detail,
  onMutated,
}: {
  detail: AssessmentTaskDetailDto;
  onMutated: () => void;
}) {
  const { message, modal, handleApiFormError } = useWorkspaceFeedback();
  const qc = useQueryClient();
  const { task, template, canEdit, canViewPrivateResponse } = detail;
  const isSelf = task.source === 'Self';
  const sourceMeta = getSourceMeta(task.source);
  const taskStatusMeta = getTaskStatusMeta(task.status);

  const [scores, setScores] = useState<Record<string, { score: number; comment: string }>>(() => {
    const map: Record<string, { score: number; comment: string }> = {};
    for (const s of detail.response?.scores ?? []) {
      map[s.criterionId] = { score: s.score, comment: s.comment || '' };
    }
    return map;
  });
  const [comment, setComment] = useState(detail.response?.comment || '');
  const [evidenceLinksText, setEvidenceLinksText] = useState((detail.response?.evidenceLinks || []).join('\n'));

  const buildPayload = () => {
    const scoreItems = Object.entries(scores)
      .filter(([, v]) => v.score >= 1 && v.score <= 5)
      .map(([criterionId, v]) => ({ criterionId, score: v.score, comment: v.comment || null }));
    const links = evidenceLinksText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    return { scores: scoreItems, comment, evidenceLinks: links };
  };

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ['my-tasks-grouped'] });
    qc.invalidateQueries({ queryKey: ['my-tasks'] });
    qc.invalidateQueries({ queryKey: ['task', task.id] });
    onMutated();
  };

  const saveDraftMutation = useMutation({
    mutationFn: () =>
      apiRequest<AssessmentTaskDetailDto>(`/assessment-tasks/${task.id}/response`, {
        method: 'PUT',
        body: buildPayload(),
      }),
    onSuccess: () => {
      message.success('Đã lưu nháp phiếu đánh giá.');
      invalidateAll();
    },
    onError: (err) => handleApiFormError(err),
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const saved = await apiRequest<AssessmentTaskDetailDto>(`/assessment-tasks/${task.id}/response`, {
        method: 'PUT',
        body: buildPayload(),
      });
      return apiRequest(`/assessment-tasks/${task.id}/submit`, {
        method: 'POST',
        ifMatch: saved.task.rowVersion,
      });
    },
    onSuccess: () => {
      message.success('Đã nộp phiếu đánh giá thành công.');
      invalidateAll();
    },
    onError: (err) => handleApiFormError(err),
  });

  return (
    <Space direction="vertical" style={{ width: '100%' }} size={16}>
      <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
        <Descriptions.Item label="Nguồn đánh giá">
          <WorkspaceStatusPill tone={mapAntColorToTone(sourceMeta.color)}>{sourceMeta.label}</WorkspaceStatusPill>
        </Descriptions.Item>
        <Descriptions.Item label="Vai trò được đánh giá">
          {task.evaluateeRole ? getRoleLabel(task.evaluateeRole) : 'Chung (Toàn kỳ)'}
        </Descriptions.Item>
        <Descriptions.Item label="Trạng thái">
          <Tag color={taskStatusMeta.color} style={{ margin: 0 }}>{taskStatusMeta.label}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Dự án">{task.projectName || '—'}</Descriptions.Item>
        <Descriptions.Item label="Giai đoạn quan sát">
          {formatDate(task.effectiveStartOn)} → {formatDate(task.effectiveEndOn)} ({task.observedDays} ngày)
        </Descriptions.Item>
        <Descriptions.Item label="Allocation / Ngày quy đổi">
          {task.projectName
            ? `${task.allocationPercent ?? 100}% · ${(task.effectiveEffortDays ?? task.observedDays).toFixed(2)} ngày quy đổi`
            : `${task.observedDays} ngày`}
        </Descriptions.Item>
      </Descriptions>

      {!canEdit && canViewPrivateResponse && (
        <Alert
          type="success"
          showIcon
          message={task.status === 'Submitted' ? 'Phiếu đã hoàn thành — không thể chỉnh sửa.' : 'Phiếu đã kết thúc đánh giá — không thể chỉnh sửa.'}
        />
      )}

      {!canViewPrivateResponse ? (
        <Alert type="info" showIcon message="Nội dung chi tiết điểm và nhận xét riêng của người đánh giá được bảo mật." />
      ) : (
        <>
          {!isSelf &&
            template.criteria.map((c) => {
              const cur = scores[c.id] || { score: 0, comment: '' };
              const needsExplain = cur.score === 1 || cur.score === 5;
              return (
                <section key={c.id} className="th-panel" style={{ background: '#fafbfd' }}>
                  <div className="th-panel-header">
                    <h3 style={{ fontSize: 16, margin: 0 }}>{c.label}</h3>
                    <WorkspaceStatusPill tone="blue">Trọng số {(c.weight * 100).toFixed(0)}%</WorkspaceStatusPill>
                  </div>
                  <Radio.Group
                    value={cur.score || undefined}
                    onChange={(e) => {
                      if (!canEdit) return;
                      setScores((prev) => ({
                        ...prev,
                        [c.id]: { score: e.target.value, comment: prev[c.id]?.comment || '' },
                      }));
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      marginBottom: 12,
                      pointerEvents: canEdit ? undefined : 'none',
                    }}
                  >
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <Radio key={lvl} value={lvl}>
                        <strong>{lvl} điểm:</strong> {c.rubric[String(lvl)] || ''}
                      </Radio>
                    ))}
                  </Radio.Group>
                  <Input.TextArea
                    readOnly={!canEdit}
                    rows={2}
                    value={cur.comment}
                    onChange={(e) =>
                      setScores((prev) => ({
                        ...prev,
                        [c.id]: { score: prev[c.id]?.score || 0, comment: e.target.value },
                      }))
                    }
                    placeholder={
                      needsExplain
                        ? 'BẮT BUỘC nhập giải trình cụ thể khi chấm điểm 1 hoặc 5...'
                        : 'Nhận xét chi tiết theo tiêu chí (tùy chọn)...'
                    }
                    status={needsExplain && !cur.comment.trim() ? 'warning' : undefined}
                  />
                </section>
              );
            })}

          <section className="th-panel" style={{ background: '#fafbfd' }}>
            <div className="th-panel-header">
              <h3 style={{ fontSize: 16, margin: 0 }}>
                {isSelf ? 'Nội dung tự đánh giá (Bắt buộc)' : 'Nhận xét tổng quát (Bắt buộc)'}
              </h3>
            </div>
            <Input.TextArea
              readOnly={!canEdit}
              rows={4}
              maxLength={4000}
              showCount
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                isSelf
                  ? 'Tóm tắt kết quả đạt được, điểm mạnh, khó khăn và định hướng phát triển...'
                  : 'Nhận xét tổng quát về hiệu suất/tiềm năng của nhân sự trong giai đoạn này...'
              }
            />
            <div style={{ marginTop: 12 }}>
              <label style={{ display: 'block', fontSize: 13, color: '#475569', marginBottom: 4 }}>
                Liên kết minh chứng HTTPS (mỗi dòng một URL, tùy chọn)
              </label>
              <Input.TextArea
                readOnly={!canEdit}
                rows={2}
                value={evidenceLinksText}
                onChange={(e) => setEvidenceLinksText(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </section>

          {canEdit && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button
                loading={saveDraftMutation.isPending}
                disabled={submitMutation.isPending}
                onClick={() => saveDraftMutation.mutate()}
              >
                Lưu nháp
              </Button>
              <Button
                type="primary"
                loading={submitMutation.isPending}
                disabled={saveDraftMutation.isPending}
                onClick={() =>
                  modal.confirm({
                    title: 'Xác nhận nộp phiếu đánh giá này?',
                    content: 'Sau khi nộp, bạn sẽ không thể chỉnh sửa phiếu đánh giá này.',
                    okText: 'Nộp phiếu',
                    cancelText: 'Hủy',
                    onOk: () => submitMutation.mutateAsync(),
                  })
                }
              >
                Nộp phiếu này
              </Button>
            </div>
          )}
        </>
      )}
    </Space>
  );
}
