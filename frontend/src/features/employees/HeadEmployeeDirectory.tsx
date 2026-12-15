import { useMemo, useState } from 'react';
import { EyeOutlined, MoreOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Alert, Button, Dropdown, Empty, Input, Pagination, Select, Skeleton } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiRequest } from '@/shared/api/http';
import type { EmployeeDto, EmployeeStatus, PagedResult, ProjectDto } from '@/shared/types/api';
import { formatScore } from '@/shared/utils/format';
import { GRADE_OPTIONS } from '@/shared/utils/labels';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import { useListQueryState } from '@/shared/hooks/useListQueryState';
import './head-employee-directory.css';

export type DirectoryRow = Pick<EmployeeDto, 'id' | 'code' | 'fullName' | 'grade' | 'status'> & {
  projects: string[];
  mentorName: string | null;
  performance: number | null;
  potential: number | null;
  box: number | null;
};

const all = { value: '', label: 'Tất cả' };
const statuses = [all, { value: 'Active', label: 'Đang làm việc' }, { value: 'Inactive', label: 'Ngừng hoạt động' }];
const grades = [all, ...GRADE_OPTIONS.map(({ value }) => ({ value, label: value }))];
const sizes = [10, 20, 50].map((value) => ({ value, label: `${value} / trang` }));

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

  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (search.trim()) params.set('search', search.trim());
  if (projectId) params.set('projectId', projectId);
  if (grade) params.set('grade', grade);
  if (status) params.set('status', status);
  const query = params.toString();
  const directory = useQuery({
    queryKey: ['employees', 'head-directory', query],
    queryFn: () => apiRequest<PagedResult<DirectoryRow>>(`/employees/directory?${query}`),
  });
  const projects = useQuery({ queryKey: ['head-directory-projects'], queryFn: loadProjects });
  const rawRows = directory.data?.items ?? [];
  const [sortBy, setSortBy] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const toggleSort = (key: string) =>
    setSortBy((prev) =>
      prev?.key === key ? (prev.dir === 'asc' ? { key, dir: 'desc' } : null) : { key, dir: 'asc' },
    );
  const rows = useMemo(() => {
    if (!sortBy) return rawRows;
    const { key, dir } = sortBy;
    const mul = dir === 'asc' ? 1 : -1;
    const val = (e: DirectoryRow): string | number | null => {
      switch (key) {
        case 'code': return e.code;
        case 'fullName': return e.fullName;
        case 'grade': return e.grade;
        case 'projects': return e.projects.join(', ');
        case 'mentorName': return e.mentorName ?? null;
        case 'performance': return e.performance ?? null;
        case 'potential': return e.potential ?? null;
        case 'box': return e.box ?? null;
        case 'status': return e.status;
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
  const total = directory.data?.total ?? 0;
  const start = (page - 1) * pageSize;

  return (
    <div className="head-directory th-list-page">
      <header className="head-directory-header">
        <div>
          <h1>{canManage ? 'Quản lý nhân sự' : 'Danh sách nhân sự'}</h1>
          <p>{canManage ? 'Quản lý hồ sơ, cấp bậc và trạng thái làm việc của nhân sự trong BU.' : 'Tra cứu và xem thông tin chi tiết nhân sự trong BU.'}</p>
        </div>
        {canManage && onCreate && (
          <Button type="primary" icon={<PlusOutlined />} style={{ minHeight: 44, paddingInline: 18, fontSize: 15 }} onClick={onCreate}>
            Thêm nhân sự
          </Button>
        )}
      </header>
      <div className="head-directory-filters">
        <Input
          aria-label="Tìm theo mã, họ tên, email"
          placeholder="Tìm theo mã, họ tên, email..."
          prefix={<SearchOutlined />}
          allowClear
          value={search}
          onChange={(event) => setListState({ search: event.target.value, page: '1' })}
        />
        <label>Dự án:
          <Select aria-label="Dự án" value={projectId} loading={projects.isPending} status={projects.isError ? 'error' : undefined}
            onChange={(value) => setListState({ projectId: value, page: '1' })}
            options={[all, ...(projects.data ?? []).map(({ id, name }) => ({ value: id, label: name }))]} />
        </label>
        <label>Cấp bậc:
          <Select aria-label="Cấp bậc" value={grade} options={grades} onChange={(value) => setListState({ grade: value, page: '1' })} />
        </label>
        <label>Trạng thái:
          <Select aria-label="Trạng thái" value={status} options={statuses} onChange={(value) => setListState({ status: value, page: '1' })} />
        </label>
      </div>
      {projects.isError && <Alert type="warning" message="Không thể tải bộ lọc dự án." action={<Button onClick={() => projects.refetch()}>Thử lại</Button>} />}
      <div className="head-directory-table" tabIndex={0} role="region" aria-label="Bảng danh sách nhân sự">
        <table aria-busy={directory.isPending}>
          <thead><tr>
            <th scope="col">#</th>
            {[
              { key: 'code', label: 'Mã NV' },
              { key: 'fullName', label: 'Họ và tên' },
              { key: 'grade', label: 'Cấp bậc' },
              { key: 'projects', label: 'Dự án' },
              { key: 'mentorName', label: 'Mentor' },
              { key: 'performance', label: 'Performance' },
              { key: 'potential', label: 'Potential' },
              { key: 'box', label: 'Box' },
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
            <th scope="col" aria-label="Thao tác" style={{ width: canManage ? '7%' : '4%' }} />
          </tr></thead>
          <tbody>
            {rows.map((employee, index) => (
              <tr key={employee.id}>
                <td>{start + index + 1}</td>
                <td>{employee.code}</td>
                <td><Link to={`/employees/${employee.id}`} className="head-directory-name">
                  <WorkspaceAvatar className="head-directory-avatar" name={employee.fullName} tone={(start + index) % 5} />
                  {employee.fullName}
                </Link></td>
                <td><span className="head-directory-truncate" title={employee.grade}>{employee.grade}</span></td>
                <td><span className="head-directory-truncate" title={employee.projects.join(', ')}>{employee.projects.join(', ') || '—'}</span></td>
                <td><span className="head-directory-truncate" title={employee.mentorName ?? undefined}>{employee.mentorName ?? '—'}</span></td>
                <td>{formatScore(employee.performance)}</td>
                <td>{formatScore(employee.potential)}</td>
                <td>{employee.box == null ? '—' : <span className="head-directory-box" data-box={employee.box}>{employee.box}</span>}</td>
                <td><span className="head-directory-status" data-active={employee.status === 'Active'}>
                  {employee.status === 'Active' ? 'Đang làm việc' : 'Ngừng hoạt động'}
                </span></td>
                <td>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                    <Link className="head-directory-eye" to={`/employees/${employee.id}`} aria-label={`Xem chi tiết ${employee.fullName}`}>
                      <EyeOutlined />
                    </Link>
                    {canManage && onEdit && onToggleStatus && (
                      <Dropdown
                        trigger={['click']}
                        menu={{
                          items: [
                            { key: 'edit', label: 'Sửa hồ sơ', onClick: () => onEdit(employee) },
                            {
                              key: 'toggle',
                              label: employee.status === 'Active' ? 'Vô hiệu hóa' : 'Kích hoạt lại',
                              danger: employee.status === 'Active',
                              onClick: () => onToggleStatus(employee),
                            },
                          ],
                        }}
                      >
                        <Button type="text" icon={<MoreOutlined />} aria-label={`Thao tác cho ${employee.fullName}`} />
                      </Dropdown>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={11} className="head-directory-feedback">
              {directory.isPending ? <Skeleton active paragraph={{ rows: 4 }} /> : directory.isError ? (
                <Alert type="error" message="Không thể tải danh sách nhân sự." action={<Button onClick={() => directory.refetch()}>Thử lại</Button>} />
              ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có nhân sự phù hợp" />}
            </td></tr>}
          </tbody>
        </table>
      </div>
      <footer className="head-directory-pagination">
        <span aria-live="polite">{directory.data && (rows.length ? `Hiển thị ${start + 1}–${start + rows.length} của ${total} nhân sự` : `Hiển thị 0 của ${total} nhân sự`)}</span>
        <div>
          <Pagination aria-label="Phân trang nhân sự" current={page} pageSize={pageSize} total={total} showSizeChanger={false} onChange={(nextPage) => setListState({ page: String(nextPage) })} />
          <Select aria-label="Số nhân sự mỗi trang" value={pageSize} options={sizes} onChange={(value) => setListState({ pageSize: String(value), page: '1' })} />
        </div>
      </footer>
    </div>
  );
}
