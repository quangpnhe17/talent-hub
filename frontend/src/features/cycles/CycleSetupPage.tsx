import HrbpSetup from './HrbpSetup';
import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import WorkspaceMetricCard from '@/shared/components/WorkspaceMetricCard';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import WorkspaceTable from '@/shared/components/WorkspaceTable';
import { useState } from 'react';
import { Alert, Button, Descriptions, Form, Input, InputNumber, Modal, Select, Skeleton, Space, Tabs, Typography } from 'antd';
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  FormOutlined,
  PlayCircleOutlined,
  StopOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { DeleteOutlined } from '@ant-design/icons';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import { apiRequest } from '@/shared/api/http';
import type {
  CycleDetailDto,
  CyclePreviewDto,
  EmployeeDto,
  PagedResult,
  ParticipantDto,
  TemplateDto,
} from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { getRoleLabel, getSourceMeta } from '@/shared/utils/labels';
import { useAuth } from '@/app/AuthContext';

export default function CycleSetupPage() {
  const { message, modal, handleApiFormError } = useWorkspaceFeedback();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const qc = useQueryClient();

  const [step, setStep] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [selectedEmpIds, setSelectedEmpIds] = useState<string[]>([]);
  const [excludeTarget, setExcludeTarget] = useState<ParticipantDto | null>(null);
  const [excludeForm] = Form.useForm();

  const [editTemplate, setEditTemplate] = useState<TemplateDto | null>(null);
  const [editCriteria, setEditCriteria] = useState<{ code: string; label: string; weightPct: number; displayOrder: number; rubric: Record<string, string> }[]>([]);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['cycle', id],
    queryFn: () => apiRequest<CycleDetailDto>(`/cycles/${id}`),
    enabled: Boolean(id),
  });

  const { data: preview, refetch: refetchPreview } = useQuery({
    queryKey: ['cycle-preview', id],
    queryFn: () => apiRequest<CyclePreviewDto>(`/cycles/${id}/preview`),
    enabled: Boolean(id),
  });

  const { data: employees } = useQuery({
    queryKey: ['employees-active-select'],
    queryFn: () => apiRequest<PagedResult<EmployeeDto>>('/employees?status=Active&pageSize=100'),
    enabled: isHrbp && addOpen,
  });

  const addMutation = useMutation({
    mutationFn: (employeeIds: string[]) =>
      apiRequest(`/cycles/${id}/participants`, { method: 'POST', body: { employeeIds } }),
    onSuccess: () => {
      message.success('Đã thêm nhân sự vào kỳ đánh giá.');
      setAddOpen(false);
      setSelectedEmpIds([]);
      qc.invalidateQueries({ queryKey: ['cycle', id] });
      refetchPreview();
    },
    onError: (err) => handleApiFormError(err),
  });

  const removeMutation = useMutation({
    mutationFn: (participantId: string) =>
      apiRequest(`/cycles/${id}/participants/${participantId}`, { method: 'DELETE' }),
    onSuccess: () => {
      message.success('Đã xóa nhân sự khỏi kỳ.');
      qc.invalidateQueries({ queryKey: ['cycle', id] });
      refetchPreview();
    },
    onError: (err) => handleApiFormError(err),
  });

  const excludeMutation = useMutation({
    mutationFn: (reason: string) => {
      if (!excludeTarget) throw new Error('No target');
      return apiRequest(`/cycles/${id}/participants/${excludeTarget.id}/exclude`, {
        method: 'POST',
        body: { reason },
      });
    },
    onSuccess: () => {
      message.success('Đã loại trừ nhân sự khỏi kỳ.');
      setExcludeTarget(null);
      excludeForm.resetFields();
      qc.invalidateQueries({ queryKey: ['cycle', id] });
      refetchPreview();
    },
    onError: (err) => handleApiFormError(err, excludeForm),
  });

  const openMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/cycles/${id}/open`, {
        method: 'POST',
        body: { idempotencyKey: `open-${id}-${Date.now()}` },
        ifMatch: data?.cycle.rowVersion,
      }),
    onSuccess: () => {
      message.success('Đã mở kỳ đánh giá và sinh toàn bộ phiếu đánh giá thành công.');
      qc.invalidateQueries({ queryKey: ['cycle', id] });
      qc.invalidateQueries({ queryKey: ['cycles'] });
      navigate(`/cycles/${id}/progress`);
    },
    onError: (err) => handleApiFormError(err),
  });

  const updateTemplateMutation = useMutation({
    mutationFn: () => {
      if (!editTemplate) throw new Error('No template');
      return apiRequest<TemplateDto>(`/cycles/${id}/templates/${editTemplate.id}`, {
        method: 'PUT',
        body: {
          criteria: editCriteria.map((c, idx) => ({
            code: c.code,
            label: c.label.trim(),
            weight: Number((c.weightPct / 100).toFixed(4)),
            displayOrder: c.displayOrder || idx + 1,
            rubric: c.rubric,
          })),
        },
      });
    },
    onSuccess: () => {
      message.success('Đã cập nhật biểu mẫu đánh giá.');
      setEditTemplate(null);
      qc.invalidateQueries({ queryKey: ['cycle', id] });
    },
    onError: (err) => handleApiFormError(err),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 10 }} />;
  if (isError || !data)
    return (
      <WorkspaceQueryError error={error} message="Không thể tải thông tin kỳ đánh giá." retry={() => refetch()} />
    );

  const { cycle, participants, templates } = data;
  const isDraft = cycle.status === 'Draft';
  const canEditParticipants = isHrbp && isDraft;
  const existingEmpSet = new Set(participants.map((p) => p.employeeId));
  const availableEmployees = (employees?.items ?? []).filter((e) => !existingEmpSet.has(e.id));
  const tables = (
    <section className="th-panel">
      <Tabs
        activeKey={['', 'participants', 'templates', 'preview-tasks'][step]}
        renderTabBar={() => <></>}
        items={[
          {
            key: 'participants',
            label: `Nhân sự tham gia (${participants.length})`,
            children: (
              <WorkspaceTable<ParticipantDto>
                rowKey="id"
                size="small"
                pagination={false}
                dataSource={participants}
                columns={[
                  {
                    title: 'Mã NV',
                    dataIndex: 'employeeCode',
                    width: 100,
                    render: (v: string) => <strong>{v}</strong>,
                  },
                  { title: 'Họ tên', dataIndex: 'employeeName' },
                  { title: 'Cấp bậc', dataIndex: 'employeeGrade', width: 95 },
                  {
                    title: 'Điều kiện',
                    dataIndex: 'eligibilityStatus',
                    width: 125,
                    render: (s) => (
                      <WorkspaceStatusPill tone={s === 'Eligible' ? 'green' : 'neutral'}>
                        {s === 'Eligible' ? 'Đủ ĐK' : 'Loại trừ'}
                      </WorkspaceStatusPill>
                    ),
                  },
                  {
                    title: 'Cảnh báo nguồn / Lý do',
                    render: (_, r) => {
                      const prev = preview?.participants.find((x) => x.participantId === r.id);
                      if (r.reason) return <Typography.Text type="secondary">{r.reason}</Typography.Text>;
                      if (prev?.hasMissingSourceWarning)
                        return <WorkspaceStatusPill tone="amber">{prev.warningNote}</WorkspaceStatusPill>;
                      return <WorkspaceStatusPill tone="green">Đủ nguồn đánh giá</WorkspaceStatusPill>;
                    },
                  },
                  ...(canEditParticipants
                    ? [
                        {
                          title: 'Thao tác',
                          width: 90,
                          render: (_: unknown, r: ParticipantDto) => (
                            <Space size={0}>
                              {r.eligibilityStatus === 'Eligible' && (
                                <WorkspaceActionIcon title="Loại trừ khỏi kỳ" icon={<StopOutlined />} onClick={() => setExcludeTarget(r)} />
                              )}
                              <WorkspaceActionIcon
                                title="Xóa khỏi danh sách"
                                icon={<DeleteOutlined />}
                                danger
                                onClick={() => removeMutation.mutate(r.id)}
                              />
                            </Space>
                          ),
                        },
                      ]
                    : []),
                ]}
              />
            ),
          },
          {
            key: 'preview-tasks',
            label: `Xem trước phiếu (${preview?.tasks.length ?? 0})`,
            children: (
              <WorkspaceTable
                rowKey={(r) => `${r.employeeId}-${r.source}-${r.evaluateeRole ?? ''}-${r.evaluatorId}-${r.startOn}-${r.projectName ?? ''}-${r.allocationPercent ?? 100}`}
                size="small"
                pagination={{ pageSize: 20 }}
                dataSource={preview?.tasks ?? []}
                columns={[
                  { title: 'Nhân sự', dataIndex: 'employeeName' },
                  {
                    title: 'Nguồn đánh giá',
                    dataIndex: 'source',
                    width: 175,
                    render: (s: string) => (
                      <WorkspaceStatusPill tone={mapAntColorToTone(getSourceMeta(s).color)}>
                        {getSourceMeta(s).label}
                      </WorkspaceStatusPill>
                    ),
                  },
                  {
                    title: 'Vai trò được đánh giá',
                    dataIndex: 'evaluateeRole',
                    width: 150,
                    render: (role: string | null | undefined) => (role ? getRoleLabel(role) : 'Chung'),
                  },
                  { title: 'Người đánh giá', dataIndex: 'evaluatorName' },
                  { title: 'Dự án', dataIndex: 'projectName', render: (v) => v || '—' },
                  { title: 'Giai đoạn', render: (_, r) => `${formatDate(r.startOn)} → ${formatDate(r.endOn)}` },
                  {
                    title: 'Allocation / Quy đổi',
                    width: 140,
                    align: 'center',
                    render: (_, r) =>
                      r.projectName
                        ? `${r.allocationPercent ?? 100}% (${(r.effectiveEffortDays ?? r.observedDays).toFixed(1)}d)`
                        : `${r.observedDays}d`,
                  },
                ]}
              />
            ),
          },
          {
            key: 'templates',
            label: `Biểu mẫu & Trọng số (${templates.length})`,
            children: (
              <Space direction="vertical" style={{ width: '100%' }} size={14}>
                {templates.map((t) => (
                  <div
                    key={t.id}
                    style={{ border: '1px solid #e6edf7', borderRadius: 11, padding: 14, background: '#fbfcfe' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                        Biểu mẫu {getSourceMeta(t.source).label}
                        {t.targetRole ? ` → ${getRoleLabel(t.targetRole)}` : ''} (v{t.version})
                      </h3>
                      {canEditParticipants && t.source !== 'Self' && (
                        <Button
                          size="small"
                          onClick={() => {
                            setEditTemplate(t);
                            setEditCriteria(
                              t.criteria.map((c) => ({
                                code: c.code,
                                label: c.label,
                                weightPct: Math.round(c.weight * 100),
                                displayOrder: c.displayOrder,
                                rubric: { ...c.rubric },
                              })),
                            );
                          }}
                        >
                          Chỉnh sửa biểu mẫu
                        </Button>
                      )}
                    </div>
                    {t.criteria.length === 0 ? (
                      <Typography.Text type="secondary">Tự đánh giá dạng tự luận (trọng số 0).</Typography.Text>
                    ) : (
                      <WorkspaceTable
                        rowKey="id"
                        size="small"
                        pagination={false}
                        dataSource={t.criteria}
                        columns={[
                          { title: 'Tiêu chí', dataIndex: 'label' },
                          {
                            title: 'Thang điểm',
                            dataIndex: 'rubric',
                            render: (rubric: Record<string, string>) => (
                              <details>
                                <summary>Xem thang điểm</summary>
                                {Object.entries(rubric ?? {}).map(([score, text]) => (
                                  <p key={score}>
                                    <strong>{score} điểm</strong> {text}
                                  </p>
                                ))}
                              </details>
                            ),
                          },
                          {
                            title: 'Trọng số',
                            dataIndex: 'weight',
                            width: 110,
                            align: 'center',
                            render: (w: number) => <strong>{(w * 100).toFixed(0)}%</strong>,
                          },
                        ]}
                      />
                    )}
                  </div>
                ))}
              </Space>
            ),
          },
        ]}
      />
    </section>
  );

  return (
    <div>
      <HrbpSetup
        canEdit={canEditParticipants}
        key={cycle.id}
        data={data}
        step={step}
        setStep={setStep}
        add={
          canEditParticipants && (
            <Button icon={<UserAddOutlined />} onClick={() => setAddOpen(true)}>
              Thêm nhân sự
            </Button>
          )
        }
        activate={
          canEditParticipants && (
            <Button
              type="primary"
              icon={<PlayCircleOutlined />}
              loading={openMutation.isPending}
              onClick={() =>
                modal.confirm({
                  title: 'Mở kỳ đánh giá?',
                  content: `Hệ thống sẽ chốt snapshot cho ${preview?.eligibleCount ?? cycle.eligibleCount} nhân sự đủ điều kiện và sinh ${preview?.tasks.length ?? 0} phiếu đánh giá.`,
                  okText: 'Xác nhận mở kỳ',
                  cancelText: 'Hủy',
                  onOk: () => openMutation.mutateAsync(),
                })
              }
            >
              Mở kỳ đánh giá
            </Button>
          )
        }
        summary={
          <>
            {' '}
            {preview && (
              <div className="th-metrics">
                <WorkspaceMetricCard
                  label="Đủ điều kiện"
                  value={preview.eligibleCount}
                  description="Nhân sự tham gia đánh giá"
                  icon={<CheckCircleOutlined />}
                  tone="green"
                />
                <WorkspaceMetricCard
                  label="Cảnh báo thiếu nguồn"
                  value={preview.insufficientWarningCount}
                  description="Thiếu PM, TL, BU Head, Mentor hoặc ngày dự án quy đổi < 30%"
                  icon={<ExclamationCircleOutlined />}
                  tone={preview.insufficientWarningCount > 0 ? 'orange' : 'blue'}
                />
                <WorkspaceMetricCard
                  label="Bị loại trừ"
                  value={preview.excludedCount}
                  description="Không tính vào kỳ này"
                  icon={<StopOutlined />}
                  tone="red"
                />
                <WorkspaceMetricCard
                  label="Phiếu dự kiến sinh"
                  value={preview.tasks.length}
                  description="Tổng phiếu cần hoàn thành"
                  icon={<FormOutlined />}
                  tone="purple"
                />
              </div>
            )}
            <section className="th-panel" style={{ marginBottom: 18 }}>
              <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 4 }}>
                <Descriptions.Item label="Kỳ quan sát">
                  {formatDate(cycle.observationStart)} → {formatDate(cycle.observationEnd)}
                </Descriptions.Item>
                <Descriptions.Item label="Thời gian nộp phiếu">
                  {formatDate(cycle.submissionStart)} → {formatDate(cycle.submissionEnd)}
                </Descriptions.Item>
                <Descriptions.Item label="Đủ điều kiện">
                  {preview?.eligibleCount ?? cycle.eligibleCount}
                </Descriptions.Item>
                <Descriptions.Item label="Loại trừ">
                  {preview?.excludedCount ?? cycle.excludedCount}
                </Descriptions.Item>
              </Descriptions>
            </section>
          </>
        }
      >
        {tables}
      </HrbpSetup>
      <Modal
        title="Thêm nhân sự vào kỳ đánh giá"
        open={addOpen}
        onCancel={() => setAddOpen(false)}
        onOk={() => addMutation.mutate(selectedEmpIds)}
        confirmLoading={addMutation.isPending}
        okButtonProps={{ disabled: selectedEmpIds.length === 0 }}
        okText="Thêm nhân sự"
        cancelText="Hủy"
      >
        <Space style={{ marginBottom: 8 }}>
          <Button size="small" onClick={() => setSelectedEmpIds(availableEmployees.map((e) => e.id))}>
            Chọn tất cả ({availableEmployees.length})
          </Button>
          <Button size="small" onClick={() => setSelectedEmpIds([])}>
            Bỏ chọn
          </Button>
        </Space>
        <Select
          mode="multiple"
          style={{ width: '100%' }}
          placeholder="Chọn nhân sự đang hoạt động"
          value={selectedEmpIds}
          onChange={setSelectedEmpIds}
          optionFilterProp="label"
          options={availableEmployees.map((e) => ({
            value: e.id,
            label: `${e.code} — ${e.fullName} (${e.grade})`,
          }))}
        />
      </Modal>

      <Modal
        title={`Loại trừ ${excludeTarget?.employeeName ?? ''} khỏi kỳ`}
        open={Boolean(excludeTarget)}
        onCancel={() => setExcludeTarget(null)}
        onOk={() => excludeForm.submit()}
        confirmLoading={excludeMutation.isPending}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={excludeForm} layout="vertical" onFinish={(v) => excludeMutation.mutate(v.reason)}>
          <Form.Item name="reason" label="Lý do loại trừ" rules={[{ required: true, message: 'Nhập lý do.' }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Chỉnh sửa biểu mẫu ${editTemplate ? getSourceMeta(editTemplate.source).label : ''}${editTemplate?.targetRole ? ` → ${getRoleLabel(editTemplate.targetRole)}` : ''}`}
        open={Boolean(editTemplate)}
        width={820}
        onCancel={() => setEditTemplate(null)}
        onOk={() => updateTemplateMutation.mutate()}
        confirmLoading={updateTemplateMutation.isPending}
        okButtonProps={{
          disabled: Math.round(editCriteria.reduce((acc, c) => acc + c.weightPct, 0)) !== 100 ||
            editCriteria.some((c) => !c.label.trim() || [1, 2, 3, 4, 5].some((lvl) => !c.rubric[String(lvl)]?.trim())),
        }}
        okText="Lưu biểu mẫu"
        cancelText="Hủy"
      >
        {(() => {
          const weightSum = Math.round(editCriteria.reduce((acc, c) => acc + c.weightPct, 0));
          return (
            <Space direction="vertical" style={{ width: '100%' }} size={12}>
              <Alert
                type={weightSum === 100 ? 'info' : 'warning'}
                showIcon
                message={`Tổng trọng số hiện tại: ${weightSum}% (Yêu cầu: 100%). Biểu mẫu chỉ có thể chỉnh sửa ở trạng thái Nháp (Draft).`}
              />
              {editCriteria.map((c, idx) => (
                <div key={c.code} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                  <div style={{ display: 'flex', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 240 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 3 }}>Tên tiêu chí ({c.code})</label>
                      <Input
                        value={c.label}
                        onChange={(e) =>
                          setEditCriteria((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                        }
                      />
                    </div>
                    <div style={{ width: 130 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 3 }}>Trọng số (%)</label>
                      <InputNumber
                        min={1}
                        max={100}
                        addonAfter="%"
                        style={{ width: '100%' }}
                        value={c.weightPct}
                        onChange={(v) =>
                          setEditCriteria((prev) => prev.map((x, i) => (i === idx ? { ...x, weightPct: Number(v) || 0 } : x)))
                        }
                      />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <div key={lvl}>
                        <label style={{ fontSize: 11.5, color: '#475569' }}>Mức {lvl}</label>
                        <Input
                          size="small"
                          value={c.rubric[String(lvl)] ?? ''}
                          onChange={(e) =>
                            setEditCriteria((prev) =>
                              prev.map((x, i) =>
                                i === idx ? { ...x, rubric: { ...x.rubric, [String(lvl)]: e.target.value } } : x,
                              ),
                            )
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </Space>
          );
        })()}
      </Modal>
    </div>
  );
}
