import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, ListLayout, PageHeader, SearchField, SelectFilter, StatusBadge, useServerSort } from '@/shared/list';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useMemo, useState } from 'react';
import {
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
} from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiRequest } from '@/shared/api/http';
import type { PagedResult, ProjectDto, ProjectStatus, ProjectType } from '@/shared/types/api';
import { useAuth } from '@/app/AuthContext';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import WorkspaceProjects from './HeadProjects';
import { projectTypeOptions, projectTypes } from './projectLabels';

export default function ProjectsPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const isHrbp = Boolean(user?.capabilities.isHrbp);
  const isHead = Boolean(user?.capabilities.isHead);
  const useWorkspace = isHead || isHrbp;
  const qc = useQueryClient();

  const listDefaults = useMemo(() => ({ search: '', status: '', page: '1', pageSize: '20' }), []);
  const [listState, setListState] = useListQueryState('/projects', listDefaults, { syncUrl: !useWorkspace });
  const search = listState.search;
  const statusFilter = (listState.status || undefined) as ProjectStatus | undefined;
  const page = Math.max(1, Number(listState.page) || 1);
  const pageSize = Number(listState.pageSize) || 20;
  const { sort, param: sortParam } = useServerSort(() => setListState({ page: '1' }));

  const [typeFilter, setTypeFilter] = useState<ProjectType | undefined>();
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm();

  const [closeTarget, setCloseTarget] = useState<ProjectDto | null>(null);
  const [closeForm] = Form.useForm();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['projects', { search, statusFilter, page, pageSize, sortParam }],
    enabled: !useWorkspace,
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter) qs.set('status', statusFilter);
      if (sortParam) qs.set('sort', sortParam);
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

  const resetFilters = () => { setTypeFilter(undefined); setListState({ search: '', status: '', page: '1' }); };

  return (
    <>
      {useWorkspace ? <WorkspaceProjects canManage={isHrbp} showTechnicalLead={!isHead} onCreate={() => setCreateOpen(true)} onClose={(project) => {
        setCloseTarget(project);
        closeForm.setFieldsValue({ endOn: dayjs() });
      }} /> : <ListLayout>
      <PageHeader
        breadcrumbs={[{ label: 'Dự án' }, { label: 'Dự án của tôi' }]}
        title="Dự án của tôi"
        subtitle="Các dự án bạn đảm nhiệm vai trò Quản lý dự án (PM) hoặc Trưởng nhóm kỹ thuật (TL)."
      />

      <FilterBar onReset={resetFilters} dirty={Boolean(search || statusFilter || typeFilter)}>
        <SearchField value={search} onChange={(v) => setListState({ search: v, page: '1' })} placeholder="Tìm theo tên dự án..." />
        <SelectFilter
          label="Trạng thái"
          value={statusFilter}
          onChange={(v) => setListState({ status: v, page: '1' })}
          options={[
            { value: 'Active', label: 'Đang hoạt động' },
            { value: 'Closed', label: 'Đã đóng' },
          ]}
        />
        <SelectFilter label="Loại dự án" value={typeFilter} onChange={(v) => setTypeFilter((v || undefined) as ProjectType | undefined)} options={projectTypeOptions} />
      </FilterBar>

      <DataTable<ProjectDto>
        sort={sort}
        rowKey="id"
        unit="dự án"
        loading={isLoading}
        error={error}
        retry={() => refetch()}
        dataSource={(data?.items ?? []).filter((p) => !typeFilter || p.type === typeFilter)}
        emptyMessage="Bạn chưa phụ trách dự án nào."
        emptyHint="Dự án hiển thị tại đây khi bạn được phân công làm PM hoặc TL."
        pagination={{ current: page, pageSize, total: data?.total ?? 0, onChange: (p, s) => setListState({ page: String(p), pageSize: String(s) }), pageSizeOptions: [10, 20, 50, 100] }}
        columns={[
          {
            title: 'Dự án', sorter: true,
            dataIndex: 'name',
            width: 210,
            render: (_: unknown, r: ProjectDto) => (
              <div className="th-emp-text">
                <Link to={`/projects/${r.id}`} className="th-emp-name">{r.name}</Link>
                <small>{projectTypes[r.type ?? 'Unclassified']}</small>
              </div>
            ),
          },
          {
            title: 'Quản lý (PM)',
            dataIndex: 'currentPmName',
            width: 145,
            render: (v: string | null | undefined) => v ? <EmployeeCell name={v} avatar={false} /> : <StatusBadge tone="amber">Thiếu PM</StatusBadge>,
          },
          {
            title: 'Trưởng nhóm (TL)',
            dataIndex: 'currentTlName',
            width: 145,
            render: (v: string | null | undefined) => v ? <EmployeeCell name={v} avatar={false} /> : <StatusBadge tone="amber">Thiếu TL</StatusBadge>,
          },
          { title: 'Nhân sự', dataIndex: 'activeMemberCount', width: 85, align: 'center', render: (v: number) => <span className="th-num">{v}</span> },
          { title: 'Bắt đầu', sorter: true, dataIndex: 'startOn', width: 112, align: 'center', render: (v: string) => <DateCell value={v} /> },
          { title: 'Kết thúc', sorter: true, dataIndex: 'endOn', width: 112, align: 'center', render: (v?: string | null) => v ? <DateCell value={v} /> : <span className="th-cell-sub">—</span> },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 135,
            align: 'center',
            render: (s: ProjectStatus) => <StatusBadge tone={s === 'Active' ? 'blue' : 'green'}>{s === 'Active' ? 'Đang thực hiện' : 'Đã hoàn thành'}</StatusBadge>,
          },
          { title: 'Thao tác', key: 'actions', width: 140, render: (_: unknown, r: ProjectDto) => <ActionCell name={r.name} primary={{ key: 'view', label: 'Xem chi tiết', to: `/projects/${r.id}` }} /> },
        ]}
      />
      </ListLayout>}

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
    </>
  );
}
