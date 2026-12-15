import { useMemo, useState } from 'react';
import { DeleteOutlined, EditOutlined, EyeOutlined, MoreOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Alert, Button, Dropdown, Empty, Input, Modal, Pagination, Select, Skeleton, Tabs, Tooltip } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import { translateApiError } from '@/shared/i18n/I18nContext';
import type { PagedResult, ProjectDetailDto, ProjectDto, ProjectRole, ProjectType } from '@/shared/types/api';
import { formatDate } from '@/shared/utils/format';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import { assignmentState, assignmentStates, projectRoles, projectTypeOptions, projectTypes } from './projectLabels';
import './head-projects.css';

const all = { value: '', label: 'Tất cả' };
const stages = [
  all, { value: 'Active', label: 'Đang thực hiện' }, { value: 'EndingSoon', label: 'Sắp kết thúc' }, { value: 'Closed', label: 'Đã hoàn thành' },
];
const allocationStates = [all, ...Object.entries(assignmentStates).map(([value, { label }]) => ({ value, label }))];
const roleOptions = [all, ...Object.entries(projectRoles).map(([value, label]) => ({ value, label }))];
const pageSizes = [10, 20, 50].map((value) => ({ value, label: `${value} / trang` }));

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
  const [role, setRole] = useState<ProjectRole | ''>('');
  const [allocationStatus, setAllocationStatus] = useState('');
  const [editType, setEditType] = useState<{ project: ProjectDto; type: ProjectType }>();

  const filters = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search.trim()) filters.set('search', search.trim());
  if (status) filters.set('status', status === 'Closed' ? 'Closed' : 'Active');
  if (status && status !== 'Closed') filters.set('endingSoon', String(status === 'EndingSoon'));
  if (type) filters.set('type', type);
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
  const [sortBy, setSortBy] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const toggleSort = (key: string) =>
    setSortBy((prev) =>
      prev?.key === key ? (prev.dir === 'asc' ? { key, dir: 'desc' } : null) : { key, dir: 'asc' },
    );
  const rows = useMemo(() => {
    if (!sortBy) return rawRows;
    const { key, dir } = sortBy;
    const mul = dir === 'asc' ? 1 : -1;
    const val = (r: ProjectDto): string | number | null => {
      switch (key) {
        case 'name': return r.name;
        case 'type': return projectTypes[r.type ?? 'Unclassified'];
        case 'pm': return r.currentPmName ?? null;
        case 'tl': return r.currentTlName ?? null;
        case 'startOn': return r.startOn;
        case 'members': return r.status === 'Closed' ? (r.assignedEmployeeCount ?? r.activeMemberCount) : r.activeMemberCount;
        case 'status': return r.status;
        default: return null;
      }
    };
    return [...rawRows].sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * mul;
      return String(va).localeCompare(String(vb), 'vi', { numeric: true, sensitivity: 'base' }) * mul;
    });
  }, [rawRows, sortBy]);
  const start = (page - 1) * pageSize;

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

  return (
    <div className="head-projects th-list-page">
      <header className="head-projects-header">
        <div><h1>Dự án</h1><p>{tab === 'list' ? 'Quản lý danh sách dự án và phân bổ nhân sự trong BU.' : 'Theo dõi kế hoạch và phân bổ nhân sự trong BU.'}</p></div>
        {tab === 'list' && <Tooltip title={canManage ? undefined : 'Chỉ HRBP có quyền tạo dự án'}>
          <span><Button type="primary" icon={<PlusOutlined />} disabled={!canManage} onClick={onCreate}>Tạo dự án</Button></span>
        </Tooltip>}
      </header>
      <Tabs activeKey={tab} onChange={(key) => key === 'allocations' ? openAllocations(requestedProject) : setParams({})}
        items={[{ key: 'list', label: 'Danh sách dự án' }, { key: 'allocations', label: 'Phân bổ nhân sự' }]} />
      {tab === 'list' ? (
        <>
          <div className="head-projects-filters">
            <Input aria-label="Tìm theo tên dự án" placeholder="Tìm theo tên dự án..." prefix={<SearchOutlined />} allowClear
              value={search} onChange={(event) => setListState({ search: event.target.value, page: '1' })} />
            <label>Trạng thái:<Select aria-label="Trạng thái dự án" options={stages} value={status} onChange={(value) => setListState({ status: value, page: '1' })} /></label>
            <label>Loại dự án:<Select aria-label="Loại dự án" options={[all, ...projectTypeOptions]} value={type}
              onChange={(value) => setListState({ type: value, page: '1' })} /></label>
          </div>
          <section className="head-projects-card" aria-label="Danh sách dự án">
            {list.isPending ? <Skeleton active /> : list.isError ?
              <Alert type="error" message="Không thể tải danh sách dự án." action={<Button onClick={() => list.refetch()}>Thử lại</Button>} /> :
              <div className="head-projects-scroll" tabIndex={0} role="region" aria-label="Bảng dự án">
                <table className="head-projects-table">
                  <thead><tr>
                    <th scope="col">#</th>
                    {[
                      { key: 'name', label: 'Tên dự án' },
                      { key: 'type', label: 'Loại dự án' },
                      { key: 'pm', label: 'Quản lý dự án' },
                      ...(showTechnicalLead ? [{ key: 'tl', label: 'Trưởng nhóm kỹ thuật' }] : []),
                      { key: 'startOn', label: 'Thời gian' },
                      { key: 'members', label: 'Nhân sự' },
                      { key: 'status', label: 'Trạng thái' },
                    ].map((col) => {
                      const active = sortBy?.key === col.key;
                      const indicator = active ? (sortBy.dir === 'asc' ? ' ▲' : ' ▼') : ' ⇅';
                      return (
                        <th
                          scope="col"
                          key={col.key}
                          onClick={() => toggleSort(col.key)}
                          style={{ cursor: 'pointer', userSelect: 'none', whiteSpace: 'nowrap' }}
                          title="Bấm để sắp xếp"
                        >
                          {col.label}
                          <span style={{ opacity: active ? 1 : 0.35, fontSize: 11 }}>{indicator}</span>
                        </th>
                      );
                    })}
                    <th scope="col">Thao tác</th>
                  </tr></thead>
                  <tbody>{rows.map((row, index) => {
                    const stage = row.status === 'Closed' ? 'Closed' : row.isEndingSoon ? 'EndingSoon' : 'Active';
                    const url = `/projects/${row.id}`;
                    const editable = canManage && row.status === 'Active';
                    return <tr key={row.id}>
                      <td>{start + index + 1}</td>
                      <td><Link className="head-project-link" to={url}>{row.name}</Link></td>
                      <td>{projectTypes[row.type ?? 'Unclassified']}</td>
                      <td>{row.currentPmName ? <span className="head-project-person"><WorkspaceAvatar className="head-project-avatar" name={row.currentPmName} tone={index % 4} />{row.currentPmName}</span> : '—'}</td>
                      {showTechnicalLead && <td>{row.currentTlName ?? 'Chưa phân công'}</td>}
                      <td>{formatDate(row.startOn)} – {row.endOn ? formatDate(row.endOn) : 'Chưa xác định'}</td>
                      <td className="head-project-count" title={row.status === 'Closed' ? 'Tổng số người từng được phân công' : 'Số người đang tham gia'}>{row.status === 'Closed' ? row.assignedEmployeeCount ?? row.activeMemberCount : row.activeMemberCount}</td>
                      <td><span className="head-project-status" data-status={stage}>{stages.find(({ value }) => value === stage)?.label}</span></td>
                      <td><div className="head-project-actions">
                        <Link to={url} aria-label={`Xem chi tiết ${row.name}`}><EyeOutlined /></Link>
                        <Dropdown trigger={['click']} menu={{ items: [
                          { key: 'allocations', label: 'Phân bổ nhân sự', onClick: () => openAllocations(row.id) },
                          ...(editable ? [
                            { key: 'type', label: 'Đổi loại dự án', onClick: () => { updateType.reset(); setEditType({ project: row, type: row.type ?? 'Unclassified' }); } },
                            { key: 'close', label: 'Đóng dự án', danger: true, onClick: () => onClose(row) },
                          ] : []),
                        ] }}>
                          <Button type="text" icon={<MoreOutlined />} aria-label={`Thao tác cho ${row.name}`} />
                        </Dropdown>
                      </div></td>
                    </tr>;
                  })}
                  {!rows.length && <tr><td colSpan={showTechnicalLead ? 9 : 8}><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có dự án phù hợp" /></td></tr>}</tbody>
                </table>
              </div>}
          </section>
          <footer className="head-projects-footer">
            <span aria-live="polite">{list.data && (rows.length ? `Hiển thị ${start + 1}–${start + rows.length} của ${total} dự án` : 'Hiển thị 0 dự án')}</span>
            <div>
              <Pagination aria-label="Phân trang dự án" current={page} pageSize={pageSize} total={total} showSizeChanger={false} onChange={(nextPage) => setListState({ page: String(nextPage) })} />
              <Select aria-label="Số dự án mỗi trang" value={pageSize} options={pageSizes} onChange={(value) => setListState({ pageSize: String(value), page: '1' })} />
            </div>
          </footer>
        </>
      ) : (
        <>
          <div className="head-projects-filters">
            <label>Dự án:<Select aria-label="Dự án phân bổ" placeholder="Chọn dự án" loading={choices.isPending} value={selected?.id}
              options={options.map(({ id, name }) => ({ value: id, label: name }))} onChange={openAllocations} /></label>
            <label>Vai trò:<Select aria-label="Vai trò trong dự án" options={roleOptions} value={role} onChange={setRole} /></label>
            <label>Trạng thái:<Select aria-label="Trạng thái phân bổ" options={allocationStates} value={allocationStatus} onChange={setAllocationStatus} /></label>
          </div>
          <section className="head-projects-card head-projects-allocation">
            <header><h2>Phân bổ nhân sự{selected && ` – ${selected.name}`}</h2>
              {selected && <Tooltip title={!canManage ? 'Chỉ HRBP có quyền phân công' : selected.status === 'Closed' ? 'Dự án đã hoàn thành' : undefined}>
                <span>{canManage && selected.status === 'Active' ?
                  <Link className="head-project-primary" to={`/projects/${selected.id}?from=allocations&action=add`}><PlusOutlined />Thêm phân bổ</Link> :
                  <Button type="primary" icon={<PlusOutlined />} disabled>Thêm phân bổ</Button>}</span>
              </Tooltip>}
            </header>
            {choices.isError || project.isError ? <Alert type="error" message="Không thể tải phân bổ nhân sự."
              action={<Button onClick={() => choices.isError ? choices.refetch() : project.refetch()}>Thử lại</Button>} /> :
              choices.isPending || (selected && project.isPending) ? <Skeleton active /> :
                !selected ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dự án" /> :
                  <div className="head-projects-scroll" tabIndex={0} role="region" aria-label="Bảng phân bổ nhân sự">
                    <table className="head-projects-table">
                      <thead><tr>{['#', 'Nhân viên', 'Vai trò trong dự án', 'Thời gian tham gia', 'Phân công bởi', 'Trạng thái', 'Thao tác'].map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
                      <tbody>{assignments.map((row, index) => {
                        const state = assignmentState(row);
                        const url = `/projects/${selected.id}?from=allocations&assignment=${row.id}`;
                        const editable = canManage && selected.status === 'Active' && state === 'active';
                        return <tr key={row.id}>
                          <td>{index + 1}</td>
                          <td><Link className="head-project-link head-project-person" to={`/employees/${row.employeeId}`}><WorkspaceAvatar className="head-project-avatar" name={row.employeeName} tone={index % 4} />{row.employeeName}</Link></td>
                          <td title={row.employeeTitle}>{projectRoles[row.role]}</td>
                          <td>{formatDate(row.startOn)} – {row.endOn ? formatDate(row.endOn) : 'Chưa xác định'}</td>
                          <td>{row.assignedByName ?? '—'}</td>
                          <td><span className="head-project-status" data-status={state}>{assignmentStates[state].label}</span></td>
                          <td><div className="head-project-actions">
                            {editable && row.role !== 'Member' ? <Link to={`${url}&action=replace`} aria-label={`Thay người đảm nhiệm ${row.employeeName}`}><EditOutlined /></Link> :
                              <Button type="text" disabled icon={<EditOutlined />} aria-label="Thay người đảm nhiệm" />}
                            {editable ? <Link to={`${url}&action=end`} aria-label={`Kết thúc phân công ${row.employeeName}`}><DeleteOutlined /></Link> :
                              <Button type="text" disabled icon={<DeleteOutlined />} aria-label="Kết thúc phân công" />}
                          </div></td>
                        </tr>;
                      })}
                      {!assignments.length && <tr><td colSpan={7}><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có phân công phù hợp" /></td></tr>}</tbody>
                    </table>
                  </div>}
          </section>
        </>
      )}
      <Modal title={`Đổi loại dự án — ${editType?.project.name ?? ''}`} open={Boolean(editType)} confirmLoading={updateType.isPending}
        onCancel={() => setEditType(undefined)} onOk={() => editType && updateType.mutate(editType)}>
        {updateType.isError && <Alert type="error" message={translateApiError(updateType.error)} />}
        <Select aria-label="Loại dự án mới" style={{ width: '100%', marginTop: 12 }} value={editType?.type} options={projectTypeOptions}
          onChange={(type) => setEditType((previous) => previous && { ...previous, type })} />
      </Modal>
    </div>
  );
}
