import { useMemo, useState } from 'react';
import { RoleTag, roleCode } from '@/shared/components/RoleTag';
import { PlusOutlined } from '@ant-design/icons';
import { Alert, Button, Modal, Select, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import { translateApiError } from '@/shared/i18n/I18nContext';
import type { PagedResult, ProjectAssignmentDto, ProjectDetailDto, ProjectDto, ProjectRole, ProjectType } from '@/shared/types/api';
import { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { ActionCell, DataTable, DateCell, EmployeeCell, FilterBar, FilterField, ListLayout, PageHeader, PageTabs, SearchField, SelectFilter, StatusBadge, useServerSort, sortText, sortDate } from '@/shared/list';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import { assignmentState, assignmentStates, projectRoles, projectTypeOptions, projectTypes } from './projectLabels';

const all = { value: '', label: 'Tất cả' };
const stages = [
  all, { value: 'Active', label: 'Đang thực hiện' }, { value: 'EndingSoon', label: 'Sắp kết thúc' }, { value: 'Closed', label: 'Đã hoàn thành' },
];
const allocationStates = [all, ...Object.entries(assignmentStates).map(([value, { label }]) => ({ value, label }))];
const roleOptions = [all, ...Object.keys(projectRoles).map((value) => ({ value, label: roleCode('project', value) }))];

async function loadProjectOptions() {
  const load = (page: number) => apiRequest<PagedResult<ProjectDto>>(`/projects?page=${page}&pageSize=100`);
  const first = await load(1);
  const others = await Promise.all(Array.from({ length: Math.max(0, Math.ceil(first.total / first.pageSize) - 1) },
    (_, index) => load(index + 2)));
  return [first, ...others].flatMap(({ items }) => items);
}

export default function WorkspaceProjects({ canManage, showTechnicalLead, onCreate, onClose }: {
  canManage: boolean;
  showTechnicalLead: boolean;
  onCreate: () => void;
  onClose: (project: ProjectDto) => void;
}) {
  const queryClient = useQueryClient();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'allocations' ? 'allocations' : 'list';
  const requestedProject = params.get('project') ?? undefined;
  const listDefaults = useMemo(() => ({ search: '', status: '', type: '', page: '1', pageSize: '10' }), []);
  const [listState, setListState] = useListQueryState('/projects', listDefaults);
  const search = listState.search;
  const status = listState.status;
  const type = listState.type as ProjectType | '';
  const page = Math.max(1, Number(listState.page) || 1);
  const pageSize = Number(listState.pageSize) || 10;
  const { sort, param: sortParam } = useServerSort(() => setListState({ page: '1' }));
  const [role, setRole] = useState<ProjectRole | ''>('');
  const [allocationStatus, setAllocationStatus] = useState('');
  const [editType, setEditType] = useState<{ project: ProjectDto; type: ProjectType }>();

  const filters = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search.trim()) filters.set('search', search.trim());
  if (status) filters.set('status', status === 'Closed' ? 'Closed' : 'Active');
  if (status && status !== 'Closed') filters.set('endingSoon', String(status === 'EndingSoon'));
  if (type) filters.set('type', type);
  if (sortParam) filters.set('sort', sortParam);
  const query = filters.toString();
  const list = useQuery({
    queryKey: ['projects', 'head-list', query],
    queryFn: () => apiRequest<PagedResult<ProjectDto>>(`/projects?${query}`),
    enabled: tab === 'list',
  });
  const choices = useQuery({
    queryKey: ['projects', 'head-options'],
    queryFn: loadProjectOptions,
    enabled: tab === 'allocations',
  });
  const options = choices.data ?? [];
  const selected = options.find(({ id }) => id === requestedProject) ?? options.find(({ status }) => status === 'Active') ?? options[0];
  const project = useQuery({
    queryKey: ['project', selected?.id],
    queryFn: () => apiRequest<ProjectDetailDto>(`/projects/${selected!.id}`),
    enabled: tab === 'allocations' && Boolean(selected),
  });
  const assignments = (project.data?.assignments ?? []).filter((row) =>
    (!role || row.role === role) && (!allocationStatus || assignmentState(row) === allocationStatus));
  const total = list.data?.total ?? 0;
  const rawRows = list.data?.items ?? [];

  const updateType = useMutation({
    mutationFn: ({ project, type }: { project: ProjectDto; type: ProjectType }) =>
      apiRequest<ProjectDto>(`/projects/${project.id}`, { method: 'PATCH', body: { type }, ifMatch: project.rowVersion }),
    onSuccess: async (updated) => {
      setEditType(undefined);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['projects'] }),
        queryClient.invalidateQueries({ queryKey: ['project', updated.id] }),
      ]);
    },
  });

  const openAllocations = (id?: string) => setParams(id ? { tab: 'allocations', project: id } : { tab: 'allocations' });

  const stageOf = (row: ProjectDto) => (row.status === 'Closed' ? 'Closed' : row.isEndingSoon ? 'EndingSoon' : 'Active');
  const stageTone = { Active: 'blue', EndingSoon: 'amber', Closed: 'green' } as const;
  const memberCount = (r: ProjectDto) => (r.status === 'Closed' ? r.assignedEmployeeCount ?? r.activeMemberCount : r.activeMemberCount);

  const projectColumns: ColumnsType<ProjectDto> = [
    {
      title: 'Dự án', sorter: true,
      dataIndex: 'name',
      width: 200,
      render: (_: unknown, r) => (
        <div className="th-emp-text">
          <Link className="th-emp-name" to={`/projects/${r.id}`}>{r.name}</Link>
          <small>{projectTypes[r.type ?? 'Unclassified']}</small>
        </div>
      ),
    },
    { title: 'Quản lý (PM)', dataIndex: 'currentPmName', width: 145, render: (v?: string | null) => v ? <EmployeeCell name={v} avatar={false} /> : <span className="th-cell-sub">Chưa phân công</span> },
    ...(showTechnicalLead ? [{ title: 'Trưởng nhóm (TL)', dataIndex: 'currentTlName', width: 145, render: (v?: string | null) => v ? <EmployeeCell name={v} avatar={false} /> : <span className="th-cell-sub">Chưa phân công</span> }] : []),
    { title: 'Bắt đầu', sorter: true, dataIndex: 'startOn', width: 112, align: 'center', render: (v: string) => <DateCell value={v} /> },
    { title: 'Kết thúc', sorter: true, dataIndex: 'endOn', width: 112, align: 'center', render: (v?: string | null) => v ? <DateCell value={v} /> : <span className="th-cell-sub">—</span> },
    {
      title: 'Nhân sự',
      key: 'members',
      width: 85,
      align: 'center',
      render: (_: unknown, r) => <span className="th-num" title={r.status === 'Closed' ? 'Tổng số người từng được phân công' : 'Số người đang tham gia'}>{memberCount(r)}</span>,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 135,
      align: 'center',
      render: (_: unknown, r) => { const stage = stageOf(r); return <StatusBadge tone={stageTone[stage]}>{stages.find(({ value }) => value === stage)?.label}</StatusBadge>; },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 140,
      render: (_: unknown, row) => (
        <ActionCell
          name={row.name}
          primary={{ key: 'view', label: 'Xem chi tiết', to: `/projects/${row.id}` }}
          more={[
            { key: 'allocations', label: 'Phân bổ nhân sự', onClick: () => openAllocations(row.id) },
            ...(canManage && row.status === 'Active' ? [
              { key: 'type', label: 'Đổi loại dự án', onClick: () => { updateType.reset(); setEditType({ project: row, type: row.type ?? 'Unclassified' }); } },
              { key: 'close', label: 'Đóng dự án', danger: true, onClick: () => onClose(row) },
            ] : []),
          ]}
        />
      ),
    },
  ];

  const allocationColumns: ColumnsType<ProjectAssignmentDto> = [
    {
      title: 'Nhân sự', sorter: sortText((r) => r.employeeName),
      dataIndex: 'employeeName',
      width: 230,
      render: (_: unknown, r) => <EmployeeCell name={r.employeeName} subtitle={r.employeeTitle} to={`/employees/${r.employeeId}`} />,
    },
    { title: 'Vai trò trong dự án', dataIndex: 'role', width: 190, render: (v: ProjectRole) => <RoleTag kind="project" role={v} /> },
    { title: 'Bắt đầu', sorter: sortDate((r) => r.startOn), dataIndex: 'startOn', width: 112, align: 'center', render: (v: string) => <DateCell value={v} /> },
    { title: 'Kết thúc', sorter: sortDate((r) => r.endOn), dataIndex: 'endOn', width: 112, align: 'center', render: (v?: string | null) => v ? <DateCell value={v} /> : <span className="th-cell-sub">—</span> },
    { title: 'Phân công bởi', dataIndex: 'assignedByName', width: 145, render: (v?: string | null) => v ?? '—' },
    {
      title: 'Trạng thái',
      key: 'status',
      width: 140,
      align: 'center',
      render: (_: unknown, r) => { const st = assignmentState(r); return <StatusBadge tone={mapAntColorToTone(assignmentStates[st].color)}>{assignmentStates[st].label}</StatusBadge>; },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 145,
      render: (_: unknown, row) => {
        if (!selected || !(canManage && selected.status === 'Active' && assignmentState(row) === 'active')) return null;
        const url = `/projects/${selected.id}?from=allocations&assignment=${row.id}`;
        return (
          <ActionCell
            name={row.employeeName}
            primary={row.role !== 'Member' ? { key: 'replace', label: 'Thay người', to: `${url}&action=replace` } : undefined}
            more={[{ key: 'end', label: 'Kết thúc phân công', danger: true, to: `${url}&action=end` }]}
          />
        );
      },
    },
  ];

  const resetList = () => setListState({ search: '', status: '', type: '', page: '1' });

  return (
    <ListLayout className="head-projects">
      <PageHeader
        breadcrumbs={[{ label: 'Dự án' }, { label: tab === 'list' ? 'Danh sách dự án' : 'Phân bổ nhân sự' }]}
        title={tab === 'list' ? 'Dự án' : 'Phân bổ nhân sự'}
        subtitle={tab === 'list' ? 'Quản lý danh sách dự án và phân bổ nhân sự trong BU.' : 'Theo dõi kế hoạch và phân bổ nhân sự theo từng dự án trong BU.'}
        actions={tab === 'list' ? (
          <Tooltip title={canManage ? undefined : 'Chỉ HRBP có quyền tạo dự án'}>
            <span><Button type="primary" icon={<PlusOutlined />} disabled={!canManage} onClick={onCreate}>Tạo dự án</Button></span>
          </Tooltip>
        ) : selected && (
          <Tooltip title={!canManage ? 'Chỉ HRBP có quyền phân công' : selected.status === 'Closed' ? 'Dự án đã hoàn thành' : undefined}>
            <span>
              {canManage && selected.status === 'Active'
                ? <Link to={`/projects/${selected.id}?from=allocations&action=add`}><Button type="primary" icon={<PlusOutlined />}>Thêm phân bổ</Button></Link>
                : <Button type="primary" icon={<PlusOutlined />} disabled>Thêm phân bổ</Button>}
            </span>
          </Tooltip>
        )}
      />
      <PageTabs activeKey={tab} onChange={(key) => key === 'allocations' ? openAllocations(requestedProject) : setParams({})}
        items={[{ key: 'list', label: 'Danh sách dự án' }, { key: 'allocations', label: 'Phân bổ nhân sự' }]} />
      {tab === 'list' ? (
        <>
          <FilterBar onReset={resetList} dirty={Boolean(search || status || type)}>
            <SearchField value={search} onChange={(v) => setListState({ search: v, page: '1' })} placeholder="Tìm theo tên dự án..." />
            <SelectFilter label="Trạng thái" options={stages.slice(1)} value={status} onChange={(v) => setListState({ status: v, page: '1' })} />
            <SelectFilter label="Loại dự án" options={projectTypeOptions} value={type} onChange={(v) => setListState({ type: v, page: '1' })} />
          </FilterBar>
          <DataTable<ProjectDto>
            sort={sort}
            rowKey="id"
            unit="dự án"
            loading={list.isPending}
            error={list.isError ? list.error : undefined}
            retry={() => list.refetch()}
            dataSource={rawRows}
            columns={projectColumns}
            emptyMessage="Không có dự án phù hợp."
            emptyHint="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
            pagination={{ current: page, pageSize, total, onChange: (p, s) => setListState({ page: String(p), pageSize: String(s) }), pageSizeOptions: [10, 20, 50, 100] }}
          />
        </>
      ) : (
        <>
          <FilterBar onReset={() => { setRole(''); setAllocationStatus(''); }} dirty={Boolean(role || allocationStatus)}>
            <FilterField label="Dự án">
              <Select aria-label="Dự án phân bổ" showSearch optionFilterProp="label" style={{ width: 280 }} placeholder="Chọn dự án" loading={choices.isPending} value={selected?.id}
                options={options.map(({ id, name }) => ({ value: id, label: name }))} onChange={openAllocations} />
            </FilterField>
            <SelectFilter label="Vai trò" options={roleOptions.slice(1)} value={role} onChange={(v) => setRole(v as ProjectRole | '')} />
            <SelectFilter label="Trạng thái" options={allocationStates.slice(1)} value={allocationStatus} onChange={setAllocationStatus} />
          </FilterBar>
          <DataTable<ProjectAssignmentDto>
            rowKey="id"
            unit="phân công"
            loading={choices.isPending || Boolean(selected && project.isPending)}
            error={choices.isError ? choices.error : project.isError ? project.error : undefined}
            retry={() => (choices.isError ? choices.refetch() : project.refetch())}
            dataSource={selected ? assignments : []}
            columns={allocationColumns}
            emptyMessage={selected ? 'Không có phân công phù hợp.' : 'Chưa có dự án nào.'}
            emptyHint={selected ? 'Thử bỏ bớt bộ lọc vai trò hoặc trạng thái.' : undefined}
          />
        </>
      )}
      <Modal title={`Đổi loại dự án — ${editType?.project.name ?? ''}`} open={Boolean(editType)} confirmLoading={updateType.isPending}
        onCancel={() => setEditType(undefined)} onOk={() => editType && updateType.mutate(editType)}>
        {updateType.isError && <Alert type="error" message={translateApiError(updateType.error)} />}
        <Select aria-label="Loại dự án mới" style={{ width: '100%', marginTop: 12 }} value={editType?.type} options={projectTypeOptions}
          onChange={(type) => setEditType((previous) => previous && { ...previous, type })} />
      </Modal>
    </ListLayout>
  );
}
