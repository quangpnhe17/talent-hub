import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceStatusPill from '@/shared/components/WorkspaceStatusPill';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useMemo, useState } from 'react';
import {
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
} from 'antd';
import { EyeOutlined, SearchOutlined } from '@ant-design/icons';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { PagedResult, ProjectDto, ProjectStatus, ProjectType } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import { useAuth } from '@/app/AuthContext';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import WorkspaceProjects from './HeadProjects';
import { projectTypeOptions } from './projectLabels';

export default function ProjectsPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const isHead = Boolean(user?.capabilities.isHead);
  const useWorkspace = isHead || isHrbp;
  const qc = useQueryClient();

  const listDefaults = useMemo(() => ({ search: '', status: '', page: '1' }), []);
  const [listState, setListState] = useListQueryState('/projects', listDefaults, { syncUrl: !useWorkspace });
  const search = listState.search;
  const statusFilter = (listState.status || undefined) as ProjectStatus | undefined;
  const page = Math.max(1, Number(listState.page) || 1);

  const [typeFilter, setTypeFilter] = useState<ProjectType | undefined>();
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm();

  const [closeTarget, setCloseTarget] = useState<ProjectDto | null>(null);
  const [closeForm] = Form.useForm();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['projects', { search, statusFilter, page }],
    enabled: !useWorkspace,
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), pageSize: '20' });
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter) qs.set('status', statusFilter);
      return apiRequest<PagedResult<ProjectDto>>(`/projects?${qs.toString()}`);
    },
  });

  const createMutation = useMutation({
    mutationFn: (vals: { code: string; name: string; description?: string; startOn: dayjs.Dayjs; endOn?: dayjs.Dayjs; type?: ProjectType }) =>
      apiRequest<ProjectDto>('/projects', {
        method: 'POST',
        body: {
          code: vals.code,
          name: vals.name,
          description: vals.description,
          type: vals.type ?? 'Unclassified',
          startOn: vals.startOn.format('YYYY-MM-DD'),
          endOn: vals.endOn ? vals.endOn.format('YYYY-MM-DD') : null,
        },
      }),
    onSuccess: () => {
      message.success('Tạo dự án thành công.');
      setCreateOpen(false);
      createForm.resetFields();
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['head-directory-projects'] });
    },
    onError: (err) => handleApiFormError(err, createForm),
  });

  const closeMutation = useMutation({
    mutationFn: (vals: { endOn: dayjs.Dayjs; reason: string }) => {
      if (!closeTarget) throw new Error('No project');
      return apiRequest<ProjectDto>(`/projects/${closeTarget.id}/close`, {
        method: 'POST',
        body: { endOn: vals.endOn.format('YYYY-MM-DD'), reason: vals.reason },
        ifMatch: closeTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success('Đã đóng dự án.');
      setCloseTarget(null);
      closeForm.resetFields();
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['project', closeTarget?.id] });
      qc.invalidateQueries({ queryKey: ['head-directory-projects'] });
    },
    onError: (err) => handleApiFormError(err, closeForm),
  });

  return (
    <div>
      {useWorkspace ? <WorkspaceProjects canManage={isHrbp} showTechnicalLead={!isHead} onCreate={() => setCreateOpen(true)} onClose={(project) => {
        setCloseTarget(project);
        closeForm.setFieldsValue({ endOn: dayjs() });
      }} /> : <div className="th-list-page">
      <WorkspacePageHeader
        title="Dự án của tôi"
        subtitle="Theo dõi các dự án bạn đang đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL)."
      />

      <div className="th-filter-bar">
        <Input
          placeholder="Tìm mã hoặc tên dự án..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setListState({ search: e.target.value, page: '1' })}
          style={{ width: 280 }}
          allowClear
        />
        <Select
          placeholder="Trạng thái"
          allowClear
          style={{ width: 170 }}
          value={statusFilter}
          onChange={(v) => setListState({ status: v ?? '', page: '1' })}
          options={[
            { value: 'Active', label: 'Đang hoạt động' },
            { value: 'Closed', label: 'Đã đóng' },
          ]}
        />
        <Select
          placeholder="Loại dự án"
          allowClear
          style={{ width: 170 }}
          value={typeFilter}
          onChange={(v) => setTypeFilter(v)}
          options={projectTypeOptions}
        />
      </div>

      <section className="th-panel th-table-surface">
        <WorkspaceTable<ProjectDto>
          rowKey="id"
          size="small"
          loading={isLoading}
          error={error}
          retry={() => refetch()}
          dataSource={(data?.items ?? []).filter((p) => !typeFilter || p.type === typeFilter)}
          scroll={{ x: 900 }}
          pagination={{ current: page, pageSize: 20, total: data?.total ?? 0, onChange: (p) => setListState({ page: String(p) }) }}
          columns={[
            { title: 'Mã DA', dataIndex: 'code', width: 110, render: (v: string) => <strong>{v}</strong> },
            {
              title: 'Tên dự án',
              dataIndex: 'name',
              render: (text, record) => <Link to={`/projects/${record.id}`} style={{ color: '#0648d0', fontWeight: 600 }}>{text}</Link>,
            },
            {
              title: 'Quản lý dự án (PM)',
              dataIndex: 'currentPmName',
              render: (v, _, idx) => v ? (
                <span className="th-person-cell-plain">
                  <WorkspaceAvatar className="th-avatar-circle" name={v} tone={idx % 5} />
                  {v}
                </span>
              ) : <WorkspaceStatusPill tone="amber">Thiếu PM</WorkspaceStatusPill>,
            },
            {
              title: 'Trưởng nhóm (TL)',
              dataIndex: 'currentTlName',
              render: (v) => v || <WorkspaceStatusPill tone="amber">Thiếu TL</WorkspaceStatusPill>,
            },
            { title: 'Thành viên', dataIndex: 'activeMemberCount', width: 100, align: 'center' },
            { title: 'Thời gian', width: 190, render: (_, r) => `${formatDate(r.startOn)} – ${r.endOn ? formatDate(r.endOn) : 'Đang mở'}` },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              width: 135,
              render: (s: ProjectStatus) => (
                <WorkspaceStatusPill tone={s === 'Active' ? 'blue' : 'green'}>
                  {s === 'Active' ? 'Đang thực hiện' : 'Đã hoàn thành'}
                </WorkspaceStatusPill>
              ),
            },
            {
              title: 'Thao tác',
              width: 90,
              align: 'center',
              render: (_, record) => (
                <WorkspaceActionIcon title="Chi tiết" icon={<EyeOutlined />} to={`/projects/${record.id}`} />
              ),
            },
          ]}
        />
      </section>
      </div>}

      <Modal
        title="Tạo dự án mới"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={() => createForm.submit()}
        confirmLoading={createMutation.isPending}
      >
        <Form form={createForm} layout="vertical" onFinish={(v) => createMutation.mutate(v)}>
          <Form.Item name="code" label="Mã dự án" rules={[{ required: true, message: 'Nhập mã dự án.' }]}>
            <Input placeholder="VD: PRJ-ALPHA" />
          </Form.Item>
          <Form.Item name="name" label="Tên dự án" rules={[{ required: true, message: 'Nhập tên dự án.' }]}>
            <Input placeholder="Core Banking Platform" />
          </Form.Item>
          <Form.Item name="type" label="Loại dự án">
            <Select options={projectTypeOptions} placeholder="Chưa phân loại" />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="startOn" label="Ngày bắt đầu" rules={[{ required: true, message: 'Chọn ngày bắt đầu.' }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="endOn" label="Ngày kết thúc dự kiến (tùy chọn)">
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Đóng dự án — ${closeTarget?.name ?? ''}`}
        open={Boolean(closeTarget)}
        onCancel={() => setCloseTarget(null)}
        onOk={() => closeForm.submit()}
        confirmLoading={closeMutation.isPending}
        okButtonProps={{ danger: true }}
        okText="Xác nhận đóng"
      >
        <Form form={closeForm} layout="vertical" onFinish={(v) => closeMutation.mutate(v)}>
          <Form.Item name="endOn" label="Ngày kết thúc" rules={[{ required: true, message: 'Chọn ngày kết thúc.' }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reason" label="Lý do đóng dự án" rules={[{ required: true, message: 'Nhập lý do đóng dự án.' }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
