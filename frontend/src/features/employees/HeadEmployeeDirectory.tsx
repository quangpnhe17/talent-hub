import { useMemo } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import { Alert, Button } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import type { EmployeeDto, EmployeeStatus, PagedResult, ProjectDto } from '@/shared/types/api';
import { formatScore } from '@/shared/utils/format';
import { EMPLOYEE_STATUS_META, GRADE_OPTIONS } from '@/shared/utils/labels';
import { mapAntColorToTone } from '@/shared/components/WorkspaceStatusPill';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import { ActionCell, DataTable, EmployeeCell, FilterBar, ListLayout, PageHeader, SearchField, SelectFilter, StatusBadge, useServerSort } from '@/shared/list';

export type DirectoryRow = Pick<EmployeeDto, 'id' | 'code' | 'fullName' | 'grade' | 'status'> & {
  projects: string[];
  mentorName: string | null;
  performance: number | null;
  potential: number | null;
  box: number | null;
};

const statuses = Object.entries(EMPLOYEE_STATUS_META).map(([value, { label }]) => ({ value, label }));
const grades = GRADE_OPTIONS.map(({ value }) => ({ value, label: value }));
const boxTone = (box: number) => (box >= 8 ? 'green' : box <= 2 || box === 4 ? 'red' : 'amber');

async function loadProjects() {
  const loadPage = (page: number) => apiRequest<PagedResult<ProjectDto>>(`/projects?status=Active&pageSize=100&page=${page}`);
  const first = await loadPage(1);
  const remaining = await Promise.all(Array.from(
    { length: Math.max(0, Math.ceil(first.total / first.pageSize) - 1) },
    (_, index) => loadPage(index + 2),
  ));
  return [first, ...remaining].flatMap(({ items }) => items);
}

export default function HeadEmployeeDirectory({
  canManage,
  onCreate,
  onEdit,
  onToggleStatus,
}: {
  canManage: boolean;
  onCreate?: () => void;
  onEdit?: (row: DirectoryRow) => void;
  onToggleStatus?: (row: DirectoryRow) => void;
}) {
  const defaults = useMemo(
    () => ({
      search: '',
      projectId: '',
      grade: '',
      status: canManage ? '' : 'Active',
      page: '1',
      pageSize: String(canManage ? 20 : 10),
    }),
    [canManage],
  );
  const [listState, setListState] = useListQueryState('/employees', defaults);
  const search = listState.search;
  const projectId = listState.projectId;
  const grade = listState.grade;
  const status = listState.status as EmployeeStatus | '';
  const page = Math.max(1, Number(listState.page) || 1);
  const pageSize = Number(listState.pageSize) || (canManage ? 20 : 10);
  const { sort, param: sortParam } = useServerSort(() => setListState({ page: '1' }));

  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search.trim()) params.set('search', search.trim());
  if (projectId) params.set('projectId', projectId);
  if (grade) params.set('grade', grade);
  if (status) params.set('status', status);
  if (sortParam) params.set('sort', sortParam);
  const query = params.toString();
  const directory = useQuery({
    queryKey: ['employees', 'head-directory', query],
    queryFn: () => apiRequest<PagedResult<DirectoryRow>>(`/employees/directory?${query}`),
  });
  const projects = useQuery({ queryKey: ['head-directory-projects'], queryFn: loadProjects });
  const rows = directory.data?.items ?? [];
  const total = directory.data?.total ?? 0;
  const dirty = Boolean(search || projectId || grade || status !== defaults.status);

  return (
    <ListLayout className="head-directory">
      <PageHeader
        breadcrumbs={[{ label: 'Nhân sự' }, { label: canManage ? 'Quản lý nhân sự' : 'Danh sách nhân sự' }]}
        title={canManage ? 'Quản lý nhân sự' : 'Danh sách nhân sự'}
        subtitle={canManage ? 'Quản lý hồ sơ, cấp bậc và trạng thái làm việc của nhân sự trong BU.' : 'Tra cứu và xem thông tin chi tiết nhân sự trong BU.'}
        actions={canManage && onCreate && <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>Thêm nhân sự</Button>}
      />
      <FilterBar onReset={() => setListState(defaults)} dirty={dirty}>
        <SearchField value={search} onChange={(v) => setListState({ search: v, page: '1' })} placeholder="Tìm theo mã, họ tên, email..." />
        <SelectFilter label="Dự án" width={200} value={projectId} onChange={(v) => setListState({ projectId: v, page: '1' })}
          options={(projects.data ?? []).map(({ id, name }) => ({ value: id, label: name }))} />
        <SelectFilter label="Cấp bậc" value={grade} onChange={(v) => setListState({ grade: v, page: '1' })} options={grades} />
        <SelectFilter label="Trạng thái" value={status} onChange={(v) => setListState({ status: v, page: '1' })} options={statuses} />
      </FilterBar>
      {projects.isError && <Alert type="warning" message="Không thể tải bộ lọc dự án." action={<Button onClick={() => projects.refetch()}>Thử lại</Button>} />}
      <DataTable<DirectoryRow>
        sort={sort}
        rowKey="id"
        showIndex
        unit="nhân sự"
        loading={directory.isPending}
        error={directory.error}
        retry={() => directory.refetch()}
        dataSource={rows}
        emptyMessage="Không có nhân sự phù hợp bộ lọc."
        emptyHint={dirty ? 'Thử bỏ bớt bộ lọc hoặc chọn "Đặt lại".' : undefined}
        pagination={{ current: page, pageSize, total, pageSizeOptions: [10, 20, 50, 100], onChange: (p, s) => setListState({ page: String(p), pageSize: String(s) }) }}
        columns={[
          {
            title: 'Nhân sự', sorter: true,
            dataIndex: 'fullName',
            width: 220,
            render: (_: unknown, r: DirectoryRow) => <EmployeeCell name={r.fullName} subtitle={r.grade} to={`/employees/${r.id}`} />,
          },
          ...(canManage ? [{ title: 'Mã NV', sorter: true, dataIndex: 'code', width: 96 }] : []),
          {
            title: 'Dự án',
            dataIndex: 'projects',
            width: 180,
            ellipsis: true,
            render: (p: string[]) => p.join(', ') || '—',
          },
          { title: 'Mentor', dataIndex: 'mentorName', width: 150, render: (v: string | null) => v ?? '—' },
          { title: 'Performance', dataIndex: 'performance', width: 112, align: 'center', render: (v: number | null) => <span className="th-num">{formatScore(v)}</span> },
          { title: 'Potential', dataIndex: 'potential', width: 100, align: 'center', render: (v: number | null) => <span className="th-num">{formatScore(v)}</span> },
          { title: 'Ô 9-Box', dataIndex: 'box', width: 90, align: 'center', render: (b: number | null) => (b == null ? '—' : <StatusBadge tone={boxTone(b)}>{b}</StatusBadge>) },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            width: 136,
            align: 'center',
            render: (s: EmployeeStatus) => <StatusBadge tone={mapAntColorToTone(EMPLOYEE_STATUS_META[s]?.color)}>{EMPLOYEE_STATUS_META[s]?.label ?? s}</StatusBadge>,
          },
          {
            title: 'Thao tác',
            key: 'actions',
            width: canManage ? 140 : 120,
            render: (_: unknown, r: DirectoryRow) => (
              <ActionCell
                name={r.fullName}
                primary={{ key: 'view', label: 'Xem chi tiết', to: `/employees/${r.id}` }}
                more={canManage && onEdit && onToggleStatus ? [
                  { key: 'edit', label: 'Sửa hồ sơ', onClick: () => onEdit(r) },
                  { key: 'toggle', label: r.status === 'Active' ? 'Vô hiệu hóa' : 'Kích hoạt lại', danger: r.status === 'Active', onClick: () => onToggleStatus(r) },
                ] : undefined}
              />
            ),
          },
        ]}
      />
    </ListLayout>
  );
}
