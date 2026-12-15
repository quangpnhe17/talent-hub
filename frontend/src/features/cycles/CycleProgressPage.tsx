import HrbpProgress from './HrbpProgress';
import HrbpTasks from './HrbpTasks';
import HrbpOverview from './HrbpOverview';
import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState } from 'react';
import { Alert, Button, Form, Input, Modal, Select, Skeleton } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { AssessmentTaskDto, CycleProgressDto, EmployeeDto, PagedResult } from '@/shared/types/api';
import { useAuth } from '@/app/AuthContext';
import { useI18n } from '@/shared/i18n/I18nContext';

export default function CycleProgressPage() {
  const { message, modal, handleApiFormError } = useWorkspaceFeedback();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useI18n();
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const [params, setParams] = useSearchParams();
  const selected = params.get('tab');
  const tab = selected === 'tasks' || selected === 'coverage' ? selected : 'overview';
  const setTab = (key: string) => setParams({ tab: key });
  const qc = useQueryClient();

  const [replaceTarget, setReplaceTarget] = useState<AssessmentTaskDto | null>(null);
  const [replaceForm] = Form.useForm();
  const [waiveTarget, setWaiveTarget] = useState<AssessmentTaskDto | null>(null);
  const [waiveForm] = Form.useForm();

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['cycle-progress', id],
    queryFn: () => apiRequest<CycleProgressDto>(`/cycles/${id}/progress`),
    enabled: Boolean(id),
  });

  const { data: employees } = useQuery({
    queryKey: ['employees-active-select'],
    queryFn: () => apiRequest<PagedResult<EmployeeDto>>('/employees?status=Active&pageSize=100'),
    enabled: isHrbp && Boolean(replaceTarget),
  });

  const replaceMutation = useMutation({
    mutationFn: (vals: { evaluatorId: string; reason: string }) => {
      if (!replaceTarget) throw new Error('No task');
      return apiRequest(`/assessment-tasks/${replaceTarget.id}/replace`, {
        method: 'POST',
        body: vals,
        ifMatch: replaceTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success(t('MSG.TASK_REPLACED'));
      setReplaceTarget(null);
      replaceForm.resetFields();
      qc.invalidateQueries({ queryKey: ['cycle-progress', id] });
    },
    onError: (err) => handleApiFormError(err, replaceForm),
  });

  const waiveMutation = useMutation({
    mutationFn: (vals: { reason: string }) => {
      if (!waiveTarget) throw new Error('No task');
      return apiRequest(`/assessment-tasks/${waiveTarget.id}/waive`, {
        method: 'POST',
        body: vals,
        ifMatch: waiveTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success(t('MSG.TASK_WAIVED'));
      setWaiveTarget(null);
      waiveForm.resetFields();
      qc.invalidateQueries({ queryKey: ['cycle-progress', id] });
    },
    onError: (err) => handleApiFormError(err, waiveForm),
  });

  const startReviewMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/cycles/${id}/start-review`, {
        method: 'POST',
        ifMatch: data?.cycle.rowVersion,
      }),
    onSuccess: () => {
      message.success(t('MSG.CYCLE_REVIEW_STARTED'));
      qc.invalidateQueries({ queryKey: ['cycle-progress', id] });
      qc.invalidateQueries({ queryKey: ['cycles'] });
      navigate(`/cycles/${id}/results`);
    },
    onError: (err) => handleApiFormError(err),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 10 }} />;
  if (isError || !data)
    return (
      <WorkspaceQueryError error={error} message="Không thể tải tiến độ kỳ đánh giá." retry={() => refetch()} />
    );

  const { cycle } = data;
  const canManageTasks = isHrbp && cycle.status === 'Open';

  const review = canManageTasks ? (
    <Button
      type="primary"
      disabled={!data.canStartReview}
      loading={startReviewMutation.isPending}
      onClick={() =>
        modal.confirm({
          title: 'Chuyển kỳ sang giai đoạn Rà soát?',
          content:
            'Các phiếu chưa nộp sẽ được đóng lại và hệ thống sẽ tự động tổng hợp điểm đánh giá ban đầu & phân loại 9-Box.',
          okText: 'Xác nhận',
          cancelText: 'Hủy',
          onOk: () => startReviewMutation.mutateAsync(),
        })
      }
    >
      → Chuyển rà soát
    </Button>
  ) : undefined;
  return (
    <div>
      <HrbpOverview data={data} review={review} tab={tab} onTab={setTab} />
      {tab === 'coverage' && (
        <HrbpProgress
          canManage={canManageTasks}
          key={cycle.id}
          data={data}
          loading={isFetching}
          refresh={() => refetch()}
          openTasks={(action) => setParams({ tab: 'tasks', action })}
        />
      )}
      {tab === 'tasks' && (
        <HrbpTasks
          action={params.get('action')}
          canManage={canManageTasks}
          key={cycle.id}
          data={data}
          busy={Boolean(replaceTarget || waiveTarget)}
          onReplace={setReplaceTarget}
          onWaive={setWaiveTarget}
        />
      )}
      <Modal
        title={`Thay thế người đánh giá — ${replaceTarget?.employeeName ?? ''}`}
        open={Boolean(replaceTarget)}
        onCancel={() => setReplaceTarget(null)}
        onOk={() => replaceForm.submit()}
        confirmLoading={replaceMutation.isPending}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={replaceForm} layout="vertical" onFinish={(v) => replaceMutation.mutate(v)}>
          <Form.Item name="evaluatorId" label="Người đánh giá thay thế" rules={[{ required: true }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={(employees?.items ?? [])
                .filter((e) => e.id !== replaceTarget?.employeeId && e.id !== replaceTarget?.evaluatorId)
                .map((e) => ({ value: e.id, label: `${e.code} — ${e.fullName}` }))}
            />
          </Form.Item>
          <Form.Item name="reason" label="Lý do thay thế" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Miễn trừ phiếu đánh giá — ${waiveTarget?.employeeName ?? ''}`}
        open={Boolean(waiveTarget)}
        onCancel={() => setWaiveTarget(null)}
        onOk={() => waiveForm.submit()}
        confirmLoading={waiveMutation.isPending}
        okButtonProps={{ danger: true }}
        okText="Miễn trừ"
        cancelText="Hủy"
      >
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 12 }}
          message="Miễn trừ không giảm mẫu số ngày kỳ vọng và không tự động cho điểm 0."
        />
        <Form form={waiveForm} layout="vertical" onFinish={(v) => waiveMutation.mutate(v)}>
          <Form.Item name="reason" label="Lý do miễn trừ" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
