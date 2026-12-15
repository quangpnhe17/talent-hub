import WorkspaceQueryError from '@/shared/components/WorkspaceQueryError';
import { RoleTag, roleCode } from '@/shared/components/RoleTag';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill, { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { ActionCell, DataTable, EmployeeCell, DateCell, StatusBadge, sortDate, sortText, sortNumber } from '@/shared/list';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useState } from 'react';
import {
  Alert,
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Skeleton,
  Space,
  Tabs,
} from 'antd';
import { PlusOutlined, SwapOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { EmployeeAllocationSummaryDto, EmployeeDto, PagedResult, ProjectAssignmentDto, ProjectDetailDto, ProjectRole } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import ProjectOverviewTab from './ProjectOverviewTab';
import { useAuth } from '@/app/AuthContext';
import { workspaceAccess } from '@/app/workspaceAccess';
import { assignmentState, assignmentStates, projectTypes } from './projectLabels';

export default function ProjectDetailPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { id } = useParams<{ id: string }>();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const canReadEmployee = (employeeId: string) => user &&
    (user.employeeId === employeeId || workspaceAccess.people(user.capabilities));
  const qc = useQueryClient();

  const [tab, setTab] = useState(params.get('from') === 'allocations' ? 'assignments' : 'overview');
  const [addOpen, setAddOpen] = useState(false);
  const [addForm] = Form.useForm();

  const [replaceOpen, setReplaceOpen] = useState(false);
  const [replaceForm] = Form.useForm();

  const [manualEndTarget, setEndTarget] = useState<ProjectAssignmentDto | null>(null);
  const [endForm] = Form.useForm();

  const [changeTarget, setChangeTarget] = useState<ProjectAssignmentDto | null>(null);
  const [changeForm] = Form.useForm();

  const [headOpen, setHeadOpen] = useState(false);
  const [headForm] = Form.useForm();

  const [batchOpen, setBatchOpen] = useState(false);
  const [batchEffectiveOn, setBatchEffectiveOn] = useState<dayjs.Dayjs>(dayjs());
  const [batchReason, setBatchReason] = useState('');
  const [batchEdits, setBatchEdits] = useState<Record<string, { action: 'Keep' | 'End' | 'Change'; role: ProjectRole; allocationPercent: number }>>({});
  const [batchAdds, setBatchAdds] = useState<{ key: string; employeeId?: string; role: ProjectRole; allocationPercent: number }[]>([]);

  const [conflictOpen, setConflictOpen] = useState(false);
  const [conflictValues, setConflictValues] = useState<Record<string, number>>({});
  const [conflictSummaries, setConflictSummaries] = useState<Record<string, EmployeeAllocationSummaryDto>>({});

  const selectedAddEmpId = Form.useWatch('employeeId', addForm) as string | undefined;

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['project', id],
    queryFn: () => apiRequest<ProjectDetailDto>(`/projects/${id}`),
    enabled: Boolean(id),
  });
  const action = params.get('action');
  const fromAllocations = params.get('from') === 'allocations';
  const canManage = isHrbp && data?.project.status === 'Active';
  const target = data?.assignments.find((assignment) => assignment.id === params.get('assignment') && assignment.isActive);
  const showAdd = canManage && (addOpen || action === 'add');
  const showReplace = canManage && (replaceOpen || (action === 'replace' && Boolean(target && target.role !== 'Member')));
  const endTarget = canManage ? manualEndTarget ?? (action === 'end' ? target : undefined) : undefined;

  const clearAction = () => {
    if (!action) return;
    setParams(fromAllocations ? { from: 'allocations' } : {}, { replace: true });
  };

  const { data: employees } = useQuery({
    queryKey: ['employees-active-select'],
    queryFn: () => apiRequest<PagedResult<EmployeeDto>>('/employees?status=Active&pageSize=100'),
    enabled: showAdd || showReplace || headOpen || batchOpen,
  });

  const { data: addEmpAlloc } = useQuery({
    queryKey: ['emp-alloc-summary', selectedAddEmpId],
    queryFn: () => apiRequest<EmployeeAllocationSummaryDto>(`/employees/${selectedAddEmpId}/allocation-summary`),
    enabled: Boolean(showAdd && selectedAddEmpId),
  });

  const addMutation = useMutation({
    mutationFn: (vals: { employeeId: string; role: ProjectRole; allocationPercent: number; startOn: dayjs.Dayjs; endOn?: dayjs.Dayjs }) =>
      apiRequest<ProjectAssignmentDto>(`/projects/${id}/assignments`, {
        method: 'POST',
        body: {
          employeeId: vals.employeeId,
          role: vals.role,
          allocationPercent: vals.allocationPercent ?? 100,
          startOn: vals.startOn.format('YYYY-MM-DD'),
          endOn: vals.endOn ? vals.endOn.format('YYYY-MM-DD') : null,
        },
      }),
    onSuccess: (res) => {
      message.success('Đã thêm phân công dự án.');
      if (res.retroactiveCycleWarning) message.warning(res.retroactiveCycleWarning);
      setAddOpen(false);
      clearAction();
      addForm.resetFields();
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => handleApiFormError(err, addForm),
  });

  const replaceMutation = useMutation({
    mutationFn: (vals: { role: ProjectRole; newEmployeeId: string; allocationPercent: number; effectiveOn: dayjs.Dayjs; reason: string }) =>
      apiRequest<ProjectAssignmentDto>(`/projects/${id}/assignments/replace-role`, {
        method: 'POST',
        body: {
          role: vals.role,
          newEmployeeId: vals.newEmployeeId,
          allocationPercent: vals.allocationPercent ?? 100,
          effectiveOn: vals.effectiveOn.format('YYYY-MM-DD'),
          reason: vals.reason,
        },
      }),
    onSuccess: (res) => {
      message.success('Đã thay thế vai trò dự án.');
      if (res.retroactiveCycleWarning) message.warning(res.retroactiveCycleWarning);
      setReplaceOpen(false);
      clearAction();
      replaceForm.resetFields();
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => handleApiFormError(err, replaceForm),
  });

  const changeMutation = useMutation({
    mutationFn: (vals: { newRole: ProjectRole; newAllocationPercent: number; effectiveOn: dayjs.Dayjs; reason: string }) => {
      if (!changeTarget) throw new Error('No target');
      return apiRequest<ProjectAssignmentDto>(`/project-assignments/${changeTarget.id}/change`, {
        method: 'POST',
        ifMatch: changeTarget.rowVersion,
        body: {
          newRole: vals.newRole,
          newAllocationPercent: vals.newAllocationPercent,
          effectiveOn: vals.effectiveOn.format('YYYY-MM-DD'),
          reason: vals.reason,
        },
      });
    },
    onSuccess: (res) => {
      message.success('Đã cập nhật vai trò / tỷ lệ phân bổ theo ngày hiệu lực.');
      if (res.retroactiveCycleWarning) message.warning(res.retroactiveCycleWarning);
      setChangeTarget(null);
      changeForm.resetFields();
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => handleApiFormError(err, changeForm),
  });

  const headMutation = useMutation({
    mutationFn: (vals: { headEmployeeId: string; effectiveOn: dayjs.Dayjs; reason?: string }) => {
      const hasHead = Boolean(data?.project.hasActiveHead);
      if (hasHead) {
        return apiRequest(`/projects/${id}/head-assignments/replace`, {
          method: 'POST',
          body: {
            newHeadEmployeeId: vals.headEmployeeId,
            effectiveOn: vals.effectiveOn.format('YYYY-MM-DD'),
            reason: vals.reason || 'Thay đổi BU Head phụ trách',
          },
        });
      }
      return apiRequest(`/projects/${id}/head-assignments`, {
        method: 'POST',
        body: {
          headEmployeeId: vals.headEmployeeId,
          startOn: vals.effectiveOn.format('YYYY-MM-DD'),
          endOn: null,
        },
      });
    },
    onSuccess: () => {
      message.success('Đã cập nhật BU Head phụ trách dự án.');
      setHeadOpen(false);
      headForm.resetFields();
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => handleApiFormError(err, headForm),
  });

  const endMutation = useMutation({
    mutationFn: (vals: { endOn: dayjs.Dayjs; reason: string }) => {
      if (!endTarget) throw new Error('No target');
      return apiRequest<ProjectAssignmentDto>(`/project-assignments/${endTarget.id}/end`, {
        method: 'POST',
        body: { endOn: vals.endOn.format('YYYY-MM-DD'), reason: vals.reason },
        ifMatch: endTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success('Đã kết thúc phân công.');
      setEndTarget(null);
      clearAction();
      endForm.resetFields();
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => handleApiFormError(err, endForm),
  });

  const batchMutation = useMutation({
    mutationFn: () => {
      const ops: { action: string; assignmentId?: string; employeeId?: string; role?: ProjectRole; allocationPercent?: number }[] = [];
      for (const [assignmentId, cfg] of Object.entries(batchEdits)) {
        if (cfg.action === 'End') ops.push({ action: 'End', assignmentId });
        else if (cfg.action === 'Change') {
          ops.push({ action: 'Change', assignmentId, role: cfg.role, allocationPercent: cfg.allocationPercent });
        }
      }
      for (const add of batchAdds) {
        if (add.employeeId) {
          ops.push({ action: 'Add', employeeId: add.employeeId, role: add.role, allocationPercent: add.allocationPercent });
        }
      }
      return apiRequest<{ affectedAssignments: ProjectAssignmentDto[]; retroactiveCycleWarning?: string | null }>(
        `/projects/${id}/assignments/batch-transition`,
        {
          method: 'POST',
          body: {
            effectiveOn: batchEffectiveOn.format('YYYY-MM-DD'),
            reason: batchReason.trim(),
            operations: ops,
          },
        },
      );
    },
    onSuccess: (res) => {
      message.success('Đã thực hiện chuyển đổi phân công đồng loạt.');
      if (res.retroactiveCycleWarning) message.warning(res.retroactiveCycleWarning);
      setBatchOpen(false);
      setBatchReason('');
      setBatchAdds([]);
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => handleApiFormError(err),
  });

  const resolveConflictsMutation = useMutation({
    mutationFn: () => {
      const items = Object.entries(conflictValues).map(([assignmentId, allocationPercent]) => ({
        assignmentId,
        allocationPercent,
      }));
      return apiRequest<ProjectAssignmentDto[]>('/project-assignments/resolve-conflicts', {
        method: 'POST',
        body: { items },
      });
    },
    onSuccess: () => {
      message.success('Đã xác nhận tỷ lệ phân bổ cho các phân công xung đột.');
      setConflictOpen(false);
      qc.invalidateQueries({ queryKey: ['project', id] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (err) => handleApiFormError(err),
  });

  if (isLoading) return <Skeleton active paragraph={{ rows: 8 }} />;
  if (isError || !data) return <WorkspaceQueryError error={error} message="Không thể tải thông tin dự án." retry={() => refetch()} />;

  const { project, assignments } = data;
  const empOptions = (employees?.items ?? []).map((e) => ({
    value: e.id,
    label: `${e.code} — ${e.fullName} (${e.title})`,
  }));

  const overviewContent = (
    <ProjectOverviewTab
      project={project}
      assignments={assignments}
      canManage={Boolean(canManage)}
      canReadEmployee={canReadEmployee}
      onChangeHead={() => setHeadOpen(true)}
      onViewAll={() => setTab('assignments')}
    />
  );

  const historyEvents = [
    ...assignments.flatMap((x) => [
      { key: x.id + 's', on: x.startOn, who: x.employeeName, what: 'Bắt đầu tham gia với vai trò ' + roleCode('project', x.role) + (x.allocationPercent != null ? ' (' + x.allocationPercent + '%)' : ''), note: x.assignedByName ? 'Bởi ' + x.assignedByName : '' },
      ...(x.endOn ? [{ key: x.id + 'e', on: x.endOn, who: x.employeeName, what: 'Kết thúc vai trò ' + roleCode('project', x.role), note: x.endReason ?? '' }] : []),
    ]),
    ...(data.headAssignments ?? []).flatMap((h) => [
      { key: h.id + 's', on: h.startOn, who: h.headEmployeeName, what: 'Được gán BU Head phụ trách', note: '' },
      ...(h.endOn ? [{ key: h.id + 'e', on: h.endOn, who: h.headEmployeeName, what: 'Kết thúc vai trò BU Head', note: h.endReason ?? '' }] : []),
    ]),
  ].sort((x, y) => y.on.localeCompare(x.on));
  const historyContent = (
    <section className="th-panel">
      <div className="th-panel-header"><h2>Lịch sử thay đổi ({historyEvents.length})</h2></div>
      <DataTable
        rowKey="key"
        unit="thay đổi"
        dataSource={historyEvents}
        emptyMessage="Dự án chưa có thay đổi nào."
        tableLayout="fixed"
        scroll={{ x: undefined }}
        columns={[
          { title: 'Ngày hiệu lực', sorter: sortDate((r) => r.on), key: 'on', width: '16%', render: (_: unknown, e) => <DateCell value={e.on} /> },
          { title: 'Nhân sự', dataIndex: 'who', width: '22%' },
          { title: 'Thay đổi', dataIndex: 'what', width: '40%' },
          { title: 'Ghi chú', dataIndex: 'note', width: '22%', render: (v: string) => v || '—' },
        ]}
      />
    </section>
  );

  const assignmentsContent = (
    <section className="th-panel">
      <div className="th-panel-header">
        <h2>Danh sách &amp; Lịch sử phân công ({assignments.length})</h2>
      </div>
      <DataTable<ProjectAssignmentDto>
        rowKey="id"
        unit="phân công"
        dataSource={assignments}
        emptyMessage="Dự án chưa có phân công nào."
        tableLayout="fixed"
        scroll={{ x: undefined }}
        columns={[
          {
            title: 'Nhân sự', sorter: sortText((r) => r.employeeName), width: '24%',
            dataIndex: 'employeeName',
           
            render: (_: unknown, r: ProjectAssignmentDto) => (
              <EmployeeCell name={r.employeeName} subtitle={r.employeeTitle} to={canReadEmployee(r.employeeId) ? `/employees/${r.employeeId}` : undefined} />
            ),
          },
          {
            title: 'Vai trò', width: '16%',
            dataIndex: 'role',
           
            render: (role: ProjectRole) => (
              <RoleTag kind="project" role={role} />
            ),
          },
          {
            title: 'Allocation', sorter: sortNumber((r) => r.allocationPercent), width: '12%',
            dataIndex: 'allocationPercent',
           
            align: 'center',
            render: (v: number | null | undefined, r: ProjectAssignmentDto) =>
              r.needsAllocationReview || v == null ? <StatusBadge tone="amber">Cần xác nhận</StatusBadge> : <span className="th-num"><strong>{v}%</strong></span>,
          },
          { title: 'Từ ngày', sorter: sortDate((r) => r.startOn), width: '11%', dataIndex: 'startOn', align: 'center', render: (v: string) => <DateCell value={v} /> },
          { title: 'Đến ngày', sorter: sortDate((r) => r.endOn), width: '11%', dataIndex: 'endOn', align: 'center', render: (v?: string | null) => (v ? <DateCell value={v} /> : <span className="th-cell-sub">Hiện tại</span>) },
          {
            title: 'Hiệu lực', width: '13%',
            key: 'state',
           
            align: 'center',
            render: (_: unknown, row: ProjectAssignmentDto) => {
              const state = assignmentStates[assignmentState(row)];
              return <span title={row.endReason ? `Lý do kết thúc: ${row.endReason}` : undefined}><StatusBadge tone={mapAntColorToTone(state.color)}>{state.label}</StatusBadge></span>;
            },
          },
          ...(canManage ? [{
            title: 'Thao tác',
            key: 'actions',
            fixed: false as const,
            width: '13%',
           
            render: (_: unknown, record: ProjectAssignmentDto) =>
              !record.endOn ? (
                <ActionCell
                  name={record.employeeName}
                  primary={{
                    key: 'change',
                    label: 'Đổi vai trò/%',
                    onClick: () => {
                      setChangeTarget(record);
                      changeForm.setFieldsValue({
                        newRole: record.role,
                        newAllocationPercent: record.allocationPercent ?? 100,
                        effectiveOn: dayjs(),
                      });
                    },
                  }}
                  more={[{
                    key: 'end',
                    label: 'Kết thúc phân công',
                    danger: true,
                    onClick: () => {
                      setEndTarget(record);
                      endForm.setFieldsValue({ endOn: dayjs() });
                    },
                  }]}
                />
              ) : null,
          }] : []),
        ]}
      />
    </section>
  );

  return (
    <div>
      <WorkspacePageHeader
        backTo={fromAllocations ? `/projects?tab=allocations&project=${id}` : '/projects'}
        backLabel={fromAllocations ? 'Phân bổ nhân sự' : 'Danh sách dự án'}
        breadcrumbs={[
          { label: 'Dự án', to: '/projects' },
          ...(fromAllocations ? [{ label: 'Phân bổ nhân sự', to: `/projects?tab=allocations&project=${id}` }] : []),
          { label: project.name },
        ]}
        title={`${project.code} — ${project.name}`}
        subtitle={
          <Space size={8} wrap>
            <WorkspaceStatusPill tone={project.status === 'Active' ? 'blue' : 'green'}>
              {project.status === 'Active' ? 'Đang hoạt động' : 'Đã đóng'}
            </WorkspaceStatusPill>
            <span>{projectTypes[project.type ?? 'Unclassified']}</span>
          </Space>
        }
        actions={
          canManage ? (
            <>
              <Button
                onClick={() => {
                  const init: Record<string, { action: 'Keep' | 'End' | 'Change'; role: ProjectRole; allocationPercent: number }> = {};
                  for (const a of assignments.filter((x) => !x.endOn)) {
                    init[a.id] = { action: 'Keep', role: a.role, allocationPercent: a.allocationPercent ?? 100 };
                  }
                  setBatchEdits(init);
                  setBatchEffectiveOn(dayjs());
                  setBatchReason('');
                  setBatchAdds([]);
                  setBatchOpen(true);
                }}
              >
                Chuyển đổi đồng loạt
              </Button>
              <Button icon={<SwapOutlined />} onClick={() => setReplaceOpen(true)}>
                Thay PM/TL
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddOpen(true)}>
                Phân công nhân sự
              </Button>
            </>
          ) : undefined
        }
      />

      {project.hasAllocationConflicts && (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          message="Dự án có phân công dữ liệu cũ bị chồng lấn cần xác nhận Allocation (%)."
          action={
            canManage ? (
              <Button
                size="small"
                type="primary"
                danger
                onClick={async () => {
                  const conflicted = assignments.filter((a) => a.needsAllocationReview || a.allocationPercent == null);
                  const initVals: Record<string, number> = {};
                  const uniqueEmpIds = [...new Set(conflicted.map((c) => c.employeeId))];
                  const sumMap: Record<string, EmployeeAllocationSummaryDto> = {};
                  await Promise.all(
                    uniqueEmpIds.map(async (empId) => {
                      const summary = await apiRequest<EmployeeAllocationSummaryDto>(`/employees/${empId}/allocation-summary`);
                      sumMap[empId] = summary;
                      for (const ca of summary.conflictAssignments) {
                        initVals[ca.id] = ca.allocationPercent ?? 50;
                      }
                    }),
                  );
                  setConflictSummaries(sumMap);
                  setConflictValues(initVals);
                  setConflictOpen(true);
                }}
              >
                Xử lý xung đột
              </Button>
            ) : undefined
          }
        />
      )}

      {!project.hasActivePmAndTl && project.status === 'Active' && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Dự án hiện chưa có đầy đủ Quản lý dự án và Trưởng nhóm kỹ thuật đang hoạt động. Điều này có thể ảnh hưởng đến tỷ lệ hoàn thành đánh giá."
        />
      )}

      <Tabs activeKey={tab} onChange={setTab} items={[
        { key: 'overview', label: 'Tổng quan', children: overviewContent },
        { key: 'assignments', label: 'Phân bổ nhân sự', children: assignmentsContent },
        { key: 'history', label: 'Lịch sử thay đổi', children: historyContent },
      ]} />

      <Modal
        title="Phân công nhân sự vào dự án"
        open={showAdd}
        onCancel={() => { setAddOpen(false); clearAction(); }}
        onOk={() => addForm.submit()}
        confirmLoading={addMutation.isPending}
        okText="Phân công"
        cancelText="Hủy"
      >
        <Form form={addForm} layout="vertical" initialValues={{ allocationPercent: 100 }} onFinish={(v) => addMutation.mutate(v)}>
          <Form.Item name="employeeId" label="Nhân sự" rules={[{ required: true, message: 'Chọn nhân sự.' }]}>
            <Select showSearch optionFilterProp="label" options={empOptions} placeholder="Chọn nhân sự" />
          </Form.Item>
          {addEmpAlloc && (
            <Alert
              type={addEmpAlloc.currentTotalAllocationPercent >= 100 ? 'warning' : 'info'}
              showIcon
              style={{ marginBottom: 12 }}
              message={`Phân bổ hiện tại: ${addEmpAlloc.currentTotalAllocationPercent}% (Còn trống: ${Math.max(0, 100 - addEmpAlloc.currentTotalAllocationPercent)}%)`}
            />
          )}
          <Form.Item name="role" label="Vai trò" rules={[{ required: true, message: 'Chọn vai trò.' }]}>
            <Select
              options={[
                { value: 'PM', label: <RoleTag kind="project" role="PM" /> },
                { value: 'TL', label: <RoleTag kind="project" role="TL" /> },
                { value: 'Member', label: <RoleTag kind="project" role="Member" /> },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="allocationPercent"
            label="Tỷ lệ phân bổ (Allocation %, 1–100)"
            rules={[{ required: true, type: 'number', min: 1, max: 100, message: 'Nhập số nguyên từ 1 đến 100.' }]}
          >
            <InputNumber min={1} max={100} step={5} style={{ width: '100%' }} addonAfter="%" />
          </Form.Item>
          <Form.Item name="startOn" label="Từ ngày" rules={[{ required: true, message: 'Chọn ngày bắt đầu.' }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="endOn" label="Đến ngày (tùy chọn)">
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Thay thế Quản lý dự án / Trưởng nhóm kỹ thuật"
        open={showReplace}
        onCancel={() => { setReplaceOpen(false); clearAction(); }}
        onOk={() => replaceForm.submit()}
        confirmLoading={replaceMutation.isPending}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={replaceForm} layout="vertical" initialValues={{ role: action === 'replace' ? target?.role : undefined, allocationPercent: 100 }} onFinish={(v) => replaceMutation.mutate(v)}>
          <Form.Item name="role" label="Vai trò cần thay" rules={[{ required: true }]}>
            <Select options={[{ value: 'PM', label: 'PM' }, { value: 'TL', label: 'TL' }]} />
          </Form.Item>
          <Form.Item name="newEmployeeId" label="Người đảm nhiệm mới" rules={[{ required: true }]}>
            <Select showSearch optionFilterProp="label" options={empOptions} />
          </Form.Item>
          <Form.Item name="allocationPercent" label="Tỷ lệ phân bổ (%)" rules={[{ required: true, type: 'number', min: 1, max: 100 }]}>
            <InputNumber min={1} max={100} step={5} style={{ width: '100%' }} addonAfter="%" />
          </Form.Item>
          <Form.Item name="effectiveOn" label="Ngày hiệu lực" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="Lý do thay thế" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Đổi vai trò / Allocation — ${changeTarget?.employeeName ?? ''}`}
        open={Boolean(changeTarget)}
        onCancel={() => setChangeTarget(null)}
        onOk={() => changeForm.submit()}
        confirmLoading={changeMutation.isPending}
        okText="Lưu thay đổi"
        cancelText="Hủy"
      >
        <Form form={changeForm} layout="vertical" onFinish={(v) => changeMutation.mutate(v)}>
          <Form.Item name="newRole" label="Vai trò mới" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'PM', label: <RoleTag kind="project" role="PM" /> },
                { value: 'TL', label: <RoleTag kind="project" role="TL" /> },
                { value: 'Member', label: <RoleTag kind="project" role="Member" /> },
              ]}
            />
          </Form.Item>
          <Form.Item name="newAllocationPercent" label="Tỷ lệ phân bổ mới (%)" rules={[{ required: true, type: 'number', min: 1, max: 100 }]}>
            <InputNumber min={1} max={100} step={5} style={{ width: '100%' }} addonAfter="%" />
          </Form.Item>
          <Form.Item name="effectiveOn" label="Ngày hiệu lực" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="Lý do thay đổi" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={project.hasActiveHead ? 'Đổi BU Head phụ trách dự án' : 'Gán BU Head phụ trách dự án'}
        open={headOpen}
        onCancel={() => setHeadOpen(false)}
        onOk={() => headForm.submit()}
        confirmLoading={headMutation.isPending}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={headForm} layout="vertical" initialValues={{ effectiveOn: dayjs() }} onFinish={(v) => headMutation.mutate(v)}>
          <Form.Item name="headEmployeeId" label="BU Head phụ trách" rules={[{ required: true, message: 'Chọn BU Head.' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={(employees?.items ?? [])
                .filter((e) => ((e.rolesMask ?? 0) & 4) === 4)
                .map((e) => ({ value: e.id, label: `${e.code} — ${e.fullName}` }))}
            />
          </Form.Item>
          <Form.Item name="effectiveOn" label="Ngày hiệu lực" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          {project.hasActiveHead && (
            <Form.Item name="reason" label="Lý do thay đổi" rules={[{ required: true }]}>
              <Input.TextArea rows={2} />
            </Form.Item>
          )}
        </Form>
      </Modal>

      <Modal
        title={`Kết thúc phân công — ${endTarget?.employeeName ?? ''}`}
        open={Boolean(endTarget)}
        onCancel={() => { setEndTarget(null); clearAction(); }}
        onOk={() => endForm.submit()}
        confirmLoading={endMutation.isPending}
        okText="Kết thúc"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        <Form form={endForm} layout="vertical" initialValues={{ endOn: dayjs() }} onFinish={(v) => endMutation.mutate(v)}>
          <Form.Item name="endOn" label="Ngày kết thúc" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="Lý do" rules={[{ required: true }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Chuyển đổi phân công đồng loạt (1 giao dịch)"
        open={batchOpen}
        width={880}
        onCancel={() => setBatchOpen(false)}
        onOk={() => batchMutation.mutate()}
        confirmLoading={batchMutation.isPending}
        okButtonProps={{
          disabled:
            !batchReason.trim() ||
            (Object.values(batchEdits).every((x) => x.action === 'Keep') && batchAdds.every((a) => !a.employeeId)),
        }}
        okText="Xác nhận chuyển đổi"
        cancelText="Hủy"
      >
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          <Alert
            type="info"
            showIcon
            message="Tất cả thao tác Kết thúc, Đổi vai trò/% và Thêm mới sẽ được kiểm tra và lưu trong cùng một giao dịch nguyên tử (VD: PM rời dự án + TL lên PM + Member lên TL)."
          />
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Ngày hiệu lực *</label>
              <DatePicker
                format="DD/MM/YYYY"
                allowClear={false}
                value={batchEffectiveOn}
                onChange={(d) => d && setBatchEffectiveOn(d)}
              />
            </div>
            <div style={{ flex: 1, minWidth: 260 }}>
              <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Lý do chuyển đổi *</label>
              <Input
                value={batchReason}
                onChange={(e) => setBatchReason(e.target.value)}
                placeholder="VD: Bàn giao PM cũ, thăng cấp TL lên PM và Member lên TL"
              />
            </div>
          </div>

          <DataTable<ProjectAssignmentDto>
            rowKey="id"
            pagination={false}
            stickyFirst={false}
            dataSource={assignments.filter((a) => !a.endOn)}
            columns={[
              { title: 'Nhân sự', render: (_, a) => <EmployeeCell name={a.employeeName} subtitle={a.employeeTitle} /> },
              {
                title: 'Hiện tại (Trước)',
                render: (_, a) => <span><RoleTag kind="project" role={a.role} /> <span className="th-num">{a.allocationPercent ?? 100}%</span></span>,
              },
              {
                title: 'Hành động',
                width: 150,
                render: (_, a) => {
                  const cur = batchEdits[a.id] ?? { action: 'Keep', role: a.role, allocationPercent: a.allocationPercent ?? 100 };
                  return (
                    <Select
                      size="small"
                      style={{ width: 135 }}
                      value={cur.action}
                      onChange={(val) => setBatchEdits((prev) => ({ ...prev, [a.id]: { ...cur, action: val } }))}
                      options={[
                        { value: 'Keep', label: 'Giữ nguyên' },
                        { value: 'Change', label: 'Đổi vai trò / %' },
                        { value: 'End', label: 'Kết thúc / Rời DA' },
                      ]}
                    />
                  );
                },
              },
              {
                title: 'Sau thay đổi',
                width: 270,
                render: (_, a) => {
                  const cur = batchEdits[a.id];
                  if (!cur || cur.action === 'Keep') return <span style={{ color: '#64748b' }}>Giữ nguyên</span>;
                  if (cur.action === 'End') return <WorkspaceStatusPill tone="red">Kết thúc từ {batchEffectiveOn.format('DD/MM/YYYY')}</WorkspaceStatusPill>;
                  return (
                    <Space size={6}>
                      <Select
                        size="small"
                        style={{ width: 140 }}
                        value={cur.role}
                        onChange={(role) => setBatchEdits((prev) => ({ ...prev, [a.id]: { ...cur, role } }))}
                        options={[
                          { value: 'PM', label: 'PM' },
                          { value: 'TL', label: 'TL' },
                          { value: 'Member', label: 'Member' },
                        ]}
                      />
                      <InputNumber
                        size="small"
                        min={1}
                        max={100}
                        step={5}
                        style={{ width: 85 }}
                        addonAfter="%"
                        value={cur.allocationPercent}
                        onChange={(v) => setBatchEdits((prev) => ({ ...prev, [a.id]: { ...cur, allocationPercent: Number(v) || 100 } }))}
                      />
                    </Space>
                  );
                },
              },
            ]}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 13 }}>Thêm phân công mới cùng đợt (tùy chọn)</strong>
            <Button
              size="small"
              onClick={() =>
                setBatchAdds((prev) => [...prev, { key: String(Date.now() + Math.random()), role: 'Member', allocationPercent: 50 }])
              }
            >
              + Thêm nhân sự mới
            </Button>
          </div>
          {batchAdds.map((row) => (
            <Space key={row.key} wrap>
              <Select
                size="small"
                showSearch
                optionFilterProp="label"
                placeholder="Chọn nhân sự"
                style={{ width: 250 }}
                value={row.employeeId}
                options={empOptions}
                onChange={(employeeId) =>
                  setBatchAdds((prev) => prev.map((x) => (x.key === row.key ? { ...x, employeeId } : x)))
                }
              />
              <Select
                size="small"
                style={{ width: 120 }}
                value={row.role}
                onChange={(role) => setBatchAdds((prev) => prev.map((x) => (x.key === row.key ? { ...x, role } : x)))}
                options={[
                  { value: 'PM', label: 'PM' },
                  { value: 'TL', label: 'TL' },
                  { value: 'Member', label: 'Member' },
                ]}
              />
              <InputNumber
                size="small"
                min={1}
                max={100}
                addonAfter="%"
                value={row.allocationPercent}
                onChange={(v) =>
                  setBatchAdds((prev) => prev.map((x) => (x.key === row.key ? { ...x, allocationPercent: Number(v) || 100 } : x)))
                }
              />
              <Button size="small" danger onClick={() => setBatchAdds((prev) => prev.filter((x) => x.key !== row.key))}>
                Xóa
              </Button>
            </Space>
          ))}
        </Space>
      </Modal>

      <Modal
        title="Xử lý xung đột Allocation (%) dữ liệu cũ"
        open={conflictOpen}
        width={820}
        onCancel={() => setConflictOpen(false)}
        onOk={() => resolveConflictsMutation.mutate()}
        confirmLoading={resolveConflictsMutation.isPending}
        okText="Xác nhận tỷ lệ"
        cancelText="Hủy"
      >
        <Space direction="vertical" style={{ width: '100%' }} size={14}>
          <Alert
            type="warning"
            showIcon
            message="Xác nhận tỷ lệ phân bổ (%) hợp lệ cho từng phân công chồng lấn. Tổng Allocation của mỗi nhân sự tại bất kỳ thời điểm nào không được vượt quá 100%."
          />
          {Object.values(conflictSummaries).map((summary) => {
            const totalEntered = summary.conflictAssignments.reduce((acc, ca) => acc + (conflictValues[ca.id] ?? 0), 0);
            return (
              <div key={summary.employeeId} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>{summary.conflictAssignments[0]?.employeeCode} — {summary.conflictAssignments[0]?.employeeName}</strong>
                  <WorkspaceStatusPill tone={totalEntered > 100 ? 'red' : 'blue'}>
                    Tổng xung đột nhập: {totalEntered}%
                  </WorkspaceStatusPill>
                </div>
                <DataTable<ProjectAssignmentDto>
                  rowKey="id"
                  pagination={false}
                  stickyFirst={false}
                  dataSource={summary.conflictAssignments}
                  columns={[
                    { title: 'Dự án', render: (_, c) => <div className="th-emp-text"><span className="th-emp-name">{c.projectName}</span><small>{c.projectCode}</small></div> },
                    { title: 'Vai trò', dataIndex: 'role', render: (r: ProjectRole) => <RoleTag kind="project" role={r} /> },
                    { title: 'Thời gian', render: (_, c) => `${formatDate(c.startOn)} → ${c.endOn ? formatDate(c.endOn) : 'Hiện tại'}` },
                    {
                      title: 'Allocation (%)',
                      width: 140,
                      render: (_, c) => (
                        <InputNumber
                          size="small"
                          min={1}
                          max={100}
                          addonAfter="%"
                          value={conflictValues[c.id] ?? 50}
                          onChange={(v) => setConflictValues((prev) => ({ ...prev, [c.id]: Number(v) || 1 }))}
                        />
                      ),
                    },
                  ]}
                />
              </div>
            );
          })}
        </Space>
      </Modal>
    </div>
  );
}
