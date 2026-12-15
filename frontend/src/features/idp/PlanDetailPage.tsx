import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { ActionCell, DataTable, DateCell, ProgressCell, StatusBadge, sortText, sortDate, sortNumber } from '@/shared/list';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState } from 'react';
import {
  Alert,
  Button,
  DatePicker,
  Descriptions,
  Form,
  Input,
  Modal,
  Skeleton,
  Space,
  Typography,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { DevelopmentPlanDto, DevelopmentPlanItemDto } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getBoxShortName, getGoalStatusMeta, getPlanStatusMeta } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';
import CompetencyFields, { COMPETENCY_FIELD_DEFAULTS } from '@/shared/components/CompetencyFields';
import { COMPETENCY_TYPE_META, competencyLevelText } from '@/shared/utils/competency';

export default function PlanDetailPage() {
  const { message, modal, handleApiFormError } = useWorkspaceFeedback();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isHead = Boolean(user?.capabilities.isHead);
  const qc = useQueryClient();

  const [replaceItemId, setReplaceItemId] = useState<string | null>(null);
  const [replaceForm] = Form.useForm();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['plan', id],
    queryFn: () => apiRequest<DevelopmentPlanDto>(`/development-plans/${id}`),
    enabled: Boolean(id),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ['plan', id] });
    qc.invalidateQueries({ queryKey: ['plans'] });
    qc.invalidateQueries({ queryKey: ['goals'] });
  };

  const activateMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/development-plans/${id}/activate`, {
        method: 'POST',
        ifMatch: data?.rowVersion,
      }),
    onSuccess: () => {
      message.success('Đã kích hoạt IDP và tự động tạo các mục tiêu phát triển liên kết.');
      invalidate();
    },
    onError: (err) => handleApiFormError(err),
  });

  const addReplacementMutation = useMutation({
    mutationFn: (vals: { title: string; successCriteria: string; dueOn: dayjs.Dayjs; competencyType: string; competency: string; currentLevel: string; targetLevel: string }) =>
      apiRequest(`/development-plans/${id}/replacement-items`, {
        method: "POST",
        body: {
          replacedItemId: replaceItemId,
          competencyType: vals.competencyType,
          competency: vals.competency,
          currentLevel: vals.currentLevel,
          targetLevel: vals.targetLevel,
          title: vals.title,
          successCriteria: vals.successCriteria,
          dueOn: vals.dueOn.format('YYYY-MM-DD'),
        },
      }),
    onSuccess: () => {
      message.success('Đã thêm hạng mục thay thế. Chờ nhân sự xác nhận.');
      setReplaceItemId(null);
      replaceForm.resetFields();
      invalidate();
    },
    onError: (err) => handleApiFormError(err, replaceForm),
  });

  const confirmReplacementMutation = useMutation({
    mutationFn: (itemId: string) =>
      apiRequest(`/development-plans/${id}/replacement-items/${itemId}/confirm`, { method: 'POST' }),
    onSuccess: () => {
      message.success('Đã xác nhận hạng mục thay thế và tạo mục tiêu liên kết.');
      invalidate();
    },
    onError: (err) => handleApiFormError(err),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (isError || !data) return <WorkspaceQueryError error={error} message="Không thể tải chi tiết kế hoạch phát triển (IDP)." retry={() => refetch()} />;

  const statusMeta = getPlanStatusMeta(data.status);

  return (
    <div>
      <WorkspacePageHeader
        backTo={isHead ? '/reports?tab=idp' : '/plans'}
        backLabel="Danh sách IDP"
        breadcrumbs={
          isHead
            ? [{ label: 'Phát triển & báo cáo', to: '/reports?tab=idp' }, { label: data.title }]
            : [{ label: 'Kế hoạch phát triển (IDP)', to: '/plans' }, { label: data.title }]
        }
        title={`Kế hoạch phát triển: ${data.title}`}
        subtitle={
          <Space size={8} wrap>
            <WorkspaceStatusPill tone={mapAntColorToTone(statusMeta.color)}>{statusMeta.label}</WorkspaceStatusPill>
            <span>{data.cycleName ? `${data.cycleName} · ` : ''}{data.employeeName}</span>
          </Space>
        }
        actions={
          data.status === 'Draft' && data.isOwner ? (
            <Button
              type="primary"
              loading={activateMutation.isPending}
              onClick={() =>
                modal.confirm({
                  title: 'Xác nhận kích hoạt kế hoạch IDP?',
                  content: 'Hệ thống sẽ tạo tự động các mục tiêu phát triển ở trạng thái Đang thực hiện (InProgress).',
                  onOk: () => activateMutation.mutateAsync(),
                })
              }
            >
              Xác nhận &amp; Kích hoạt IDP
            </Button>
          ) : undefined
        }
      />

      {data.status === 'NeedsAttention' && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message={
            data.attentionReason ||
            'Kế hoạch đang cần bổ sung vì có mục tiêu liên kết đã bị hủy. Người hướng dẫn cần thêm hạng mục thay thế để nhân viên xác nhận.'
          }
        />
      )}

      <section className="th-panel" style={{ marginBottom: 18 }}>
        <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
          <Descriptions.Item label="Nhân sự">{data.employeeName}</Descriptions.Item>
          <Descriptions.Item label="Mentor">{data.mentorName}</Descriptions.Item>
          <Descriptions.Item label="Kỳ đánh giá">{data.cycleName || 'Chưa gắn kỳ đánh giá'}</Descriptions.Item>
          <Descriptions.Item label="Hạn hoàn thành">{formatDate(data.dueOn)}</Descriptions.Item>
          <Descriptions.Item label="Phân loại 9-Box">{data.finalBox ? `Ô ${data.finalBox} — ${getBoxShortName(data.finalBox)}` : 'Chưa có / Chưa đủ dữ liệu'}</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <WorkspaceStatusPill tone={mapAntColorToTone(statusMeta.color)}>{statusMeta.label}</WorkspaceStatusPill>
          </Descriptions.Item>
          {data.careerDirection && (
            <Descriptions.Item label="Định hướng phát triển" span={3}>{data.careerDirection}</Descriptions.Item>
          )}
          {data.reason && (
            <Descriptions.Item label="Cơ sở lập kế hoạch" span={3}>{data.reason}</Descriptions.Item>
          )}
          {data.idpSuggestion && (
            <Descriptions.Item label="Gợi ý theo 9-Box" span={3}>{data.idpSuggestion}</Descriptions.Item>
          )}
        </Descriptions>
      </section>

      <section className="th-panel">
        <div className="th-panel-header">
          <h2>Hạng mục phát triển &amp; Mục tiêu liên kết ({data.items.length})</h2>
        </div>
        <DataTable<DevelopmentPlanItemDto>
          rowKey="id"
          unit="hạng mục"
          dataSource={data.items}
          emptyMessage="Kế hoạch chưa có hạng mục phát triển năng lực nào."
          columns={[
            {
              title: 'Năng lực', sorter: sortText((r) => r.competency),
              dataIndex: 'competency',
              width: 220,
              render: (_, r) => (
                <>
                  {r.competency || 'Chưa nêu năng lực'} {r.isReplacement && <StatusBadge tone="purple">Thay thế</StatusBadge>}
                  <span className="th-cell-sub">{r.competencyType ? COMPETENCY_TYPE_META[r.competencyType]?.label : ''}</span>
                </>
              ),
            },
            { title: 'Mức mục tiêu', key: 'level', width: 170, render: (_, r) => competencyLevelText(r.currentLevel, r.targetLevel) },
            { title: 'Hoạt động thực hành', sorter: sortText((r) => r.title), dataIndex: 'title' },
            { title: 'Hạn', sorter: sortDate((r) => r.dueOn), dataIndex: 'dueOn', width: 110, align: 'center', render: (v: string) => <DateCell value={v} /> },
            {
              title: 'Tiến độ', sorter: sortNumber((r) => r.linkedGoalProgress),
              dataIndex: 'linkedGoalProgress',
              width: 150,
              render: (p: number | null | undefined, r) =>
                r.linkedGoalId ? <ProgressCell percent={p} overdue={r.linkedGoalStatus === 'Cancelled'} /> : <Typography.Text type="secondary">Chưa sinh mục tiêu</Typography.Text>,
            },
            {
              title: 'Trạng thái',
              dataIndex: 'linkedGoalStatus',
              width: 150,
              align: 'center',
              render: (st: string | null | undefined) =>
                st ? <StatusBadge tone={mapAntColorToTone(getGoalStatusMeta(st).color)}>{getGoalStatusMeta(st).label}</StatusBadge> : '—',
            },
            {
              title: 'Thao tác',
              key: 'actions',
              width: 180,
              render: (_, r) => {
                const view = r.linkedGoalId ? { key: 'goal', label: 'Xem mục tiêu', to: `/goals/${r.linkedGoalId}` } : undefined;
                if (data.status === 'NeedsAttention' && data.isCurrentMentor && r.linkedGoalStatus === 'Cancelled') {
                  return (
                    <ActionCell
                      name={r.competency}
                      primary={{
                        key: 'replace',
                        label: 'Tạo hạng mục thay thế',
                        onClick: () => {
                          setReplaceItemId(r.id);
                          replaceForm.setFieldsValue({ ...COMPETENCY_FIELD_DEFAULTS, competencyType: r.competencyType, competency: r.competency, currentLevel: r.currentLevel, targetLevel: r.targetLevel, dueOn: dayjs().add(45, 'day') });
                        },
                      }}
                      more={view ? [view] : undefined}
                    />
                  );
                }
                if (r.isReplacement && !r.confirmedByEmployee && data.isOwner) {
                  return (
                    <ActionCell
                      name={r.competency}
                      primary={{ key: 'confirm', label: 'Xác nhận thay thế', disabled: confirmReplacementMutation.isPending, onClick: () => confirmReplacementMutation.mutate(r.id) }}
                      more={view ? [view] : undefined}
                    />
                  );
                }
                return view ? <ActionCell name={r.competency} primary={view} /> : null;
              },
            },
          ]}
        />
      </section>

      <Modal
        title="Tạo hạng mục thay thế cho mục tiêu đã hủy"
        open={Boolean(replaceItemId)}
        onCancel={() => setReplaceItemId(null)}
        onOk={() => replaceForm.submit()}
        confirmLoading={addReplacementMutation.isPending}
        okText="Tạo hạng mục"
        cancelText="Hủy"
      >
        <Form form={replaceForm} layout="vertical" onFinish={(v) => addReplacementMutation.mutate(v)}>
          <CompetencyFields />
          <Form.Item name="title" label="Hoạt động thực hành" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="successCriteria" label="Tiêu chí hoàn thành" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="dueOn" label="Hạn hoàn thành" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
