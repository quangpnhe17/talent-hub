import { ActionCell, DataTable, EmployeeCell, FilterBar, ListLayout, PageHeader, SearchField, SelectFilter, StatusBadge, useServerSort } from '@/shared/list';
import { RoleTag, RoleTagGroup, roleCode } from '@/shared/components/RoleTag';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useMemo, useState } from 'react';
import { Button, Checkbox, Form, Input, Modal, Select } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import type { EmployeeDto, PagedResult, UserAccountDto } from '@/shared/types/api';
const maskKeys = (mask: number) => [(mask & 8) === 8 && 'sysadmin', (mask & 4) === 4 && 'head', (mask & 2) === 2 && 'hrbp', (mask & 1) === 1 && 'employee'].filter(Boolean) as string[];
import { useAuth } from '@/app/AuthContext';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

export default function AccountsPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const isSysAdmin = Boolean(user?.capabilities.isSysAdmin);
  const canManageRoles = isSysAdmin;
  const qc = useQueryClient();

  const defaults = useMemo(() => ({ search: '', page: '1' }), []);
  const [listState, setListState] = useListQueryState('/accounts', defaults);
  const search = listState.search;
  const page = Math.max(1, Number(listState.page) || 1);
  const [pageSize, setPageSize] = useState(20);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm] = Form.useForm();

  const [rolesTarget, setRolesTarget] = useState<UserAccountDto | null>(null);
  const [rolesForm] = Form.useForm();

  const [resetTarget, setResetTarget] = useState<UserAccountDto | null>(null);
  const [resetForm] = Form.useForm();

  const [roleFilter, setRoleFilter] = useState<number | undefined>();
  const [activeFilter, setActiveFilter] = useState<'active' | 'locked' | undefined>();
  const [pwdFilter, setPwdFilter] = useState<'mustChange' | 'ok' | undefined>();
  const hasClientFilter = roleFilter !== undefined || activeFilter !== undefined || pwdFilter !== undefined;
  const { sort, param: sortParam } = useServerSort(() => setListState({ page: '1' }));

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['users', { search, page, pageSize, hasClientFilter, sortParam }],
    queryFn: () => {
      const qs = new URLSearchParams({
        page: hasClientFilter ? '1' : String(page),
        pageSize: hasClientFilter ? '100' : String(pageSize),
      });
      if (search.trim()) qs.set('search', search.trim());
      if (sortParam) qs.set('sort', sortParam);
      return apiRequest<PagedResult<UserAccountDto>>(`/users?${qs.toString()}`);
    },
  });

  const filteredUsers = (data?.items ?? []).filter((u) => {
    if (roleFilter !== undefined && (u.rolesMask & roleFilter) !== roleFilter) return false;
    if (activeFilter === 'active' && !u.active) return false;
    if (activeFilter === 'locked' && u.active) return false;
    if (pwdFilter === 'mustChange' && !u.mustChangePassword) return false;
    if (pwdFilter === 'ok' && u.mustChangePassword) return false;
    return true;
  });

  const { data: employeesData } = useQuery({
    queryKey: ['employees-without-account'],
    queryFn: () => apiRequest<PagedResult<EmployeeDto>>('/employees?status=Active&pageSize=100'),
    enabled: createOpen,
  });

  const createMutation = useMutation({
    mutationFn: (vals: { employeeId: string; temporaryPassword: string; roles: number[] }) => {
      const mask = vals.roles.reduce((acc, bit) => acc | bit, 1);
      return apiRequest<UserAccountDto>(`/employees/${vals.employeeId}/account`, {
        method: 'POST',
        body: { temporaryPassword: vals.temporaryPassword, rolesMask: mask },
      });
    },
    onSuccess: () => {
      message.success('Đã tạo tài khoản thành công.');
      setCreateOpen(false);
      createForm.resetFields();
      qc.invalidateQueries({ queryKey: ['users'] });
      qc.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: (err) => handleApiFormError(err, createForm),
  });

  const rolesMutation = useMutation({
    mutationFn: (vals: { roles: number[] }) => {
      if (!rolesTarget) throw new Error('No target');
      const mask = vals.roles.reduce((acc, bit) => acc | bit, 1);
      return apiRequest<UserAccountDto>(`/users/${rolesTarget.id}/roles`, {
        method: 'PATCH',
        body: { rolesMask: mask },
        ifMatch: rolesTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success('Đã cập nhật phân quyền.');
      setRolesTarget(null);
      qc.invalidateQueries({ queryKey: ['users'] });
      qc.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: (err) => handleApiFormError(err, rolesForm),
  });

  const resetMutation = useMutation({
    mutationFn: (vals: { temporaryPassword: string }) => {
      if (!resetTarget) throw new Error('No target');
      return apiRequest<UserAccountDto>(`/users/${resetTarget.id}/reset-password`, {
        method: 'POST',
        body: { temporaryPassword: vals.temporaryPassword },
        ifMatch: resetTarget.rowVersion,
      });
    },
    onSuccess: () => {
      message.success('Đã đặt lại mật khẩu tạm thời.');
      setResetTarget(null);
      resetForm.resetFields();
      qc.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (err) => handleApiFormError(err, resetForm),
  });

  const employeesWithoutAccount = (employeesData?.items ?? []).filter((e) => !e.hasAccount);

  const openRoles = (record: UserAccountDto) => {
    setRolesTarget(record);
    const bits: number[] = [1];
    if ((record.rolesMask & 2) === 2) bits.push(2);
    if ((record.rolesMask & 4) === 4) bits.push(4);
    if ((record.rolesMask & 8) === 8) bits.push(8);
    rolesForm.setFieldsValue({ roles: bits });
  };
  const openReset = (record: UserAccountDto) => {
    setResetTarget(record);
    resetForm.resetFields();
  };
  const filterDirty = Boolean(search || hasClientFilter);
  const resetFilters = () => {
    setRoleFilter(undefined);
    setActiveFilter(undefined);
    setPwdFilter(undefined);
    setListState({ search: '', page: '1' });
  };

  return (
    <ListLayout>
      <PageHeader
        breadcrumbs={[{ label: 'Quản trị hệ thống' }, { label: 'Tài khoản & Phân quyền' }]}
        title="Quản lý Tài khoản & Phân quyền"
        subtitle="Cấp tài khoản đăng nhập, phân quyền vai trò và đặt lại mật khẩu tạm thời."
        actions={isSysAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            Cấp tài khoản
          </Button>
        )}
      />

      <FilterBar onReset={resetFilters} dirty={filterDirty}>
        <SearchField value={search} onChange={(v) => setListState({ search: v, page: '1' })} placeholder="Tìm theo họ tên, email..." />
        <SelectFilter
          label="Vai trò"
          value={roleFilter === undefined ? '' : String(roleFilter)}
          onChange={(v) => { setRoleFilter(v ? Number(v) : undefined); setListState({ page: '1' }); }}
          options={[
            { value: '1', label: roleCode('system', 'employee') },
            { value: '2', label: roleCode('system', 'hrbp') },
            { value: '4', label: roleCode('system', 'head') },
            { value: '8', label: roleCode('system', 'sysadmin') },
          ]}
        />
        <SelectFilter
          label="Trạng thái"
          value={activeFilter}
          onChange={(v) => { setActiveFilter((v || undefined) as typeof activeFilter); setListState({ page: '1' }); }}
          options={[
            { value: 'active', label: 'Đang hoạt động' },
            { value: 'locked', label: 'Đã khóa' },
          ]}
        />
        <SelectFilter
          label="Mật khẩu"
          width={190}
          value={pwdFilter}
          onChange={(v) => { setPwdFilter((v || undefined) as typeof pwdFilter); setListState({ page: '1' }); }}
          options={[
            { value: 'mustChange', label: 'Cần đổi mật khẩu' },
            { value: 'ok', label: 'Bình thường' },
          ]}
        />
      </FilterBar>

      <DataTable<UserAccountDto>
        sort={sort}
        rowKey="id"
        unit="tài khoản"
        loading={isLoading}
        error={error}
        retry={() => refetch()}
        dataSource={filteredUsers}
        emptyMessage="Không có tài khoản nào phù hợp."
        emptyHint="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
        pagination={hasClientFilter ? undefined : {
          current: page,
          pageSize,
          total: data?.total ?? 0,
          onChange: (p, s) => { setPageSize(s); setListState({ page: String(s !== pageSize ? 1 : p) }); },
          pageSizeOptions: [10, 20, 50, 100],
        }}
        columns={[
          {
            title: 'Nhân sự', sorter: true,
            dataIndex: 'fullName',
            width: 280,
            render: (name: string, r, idx) => <EmployeeCell name={name} subtitle={r.email} tone={idx % 5} />,
          },
          {
            title: 'Vai trò',
            dataIndex: 'rolesMask',
            width: 280,
            render: (mask: number) => (
              <RoleTagGroup kind="system" roles={maskKeys(mask)} />
            ),
          },
          {
            title: 'Trạng thái',
            dataIndex: 'active',
            width: 140,
            align: 'center',
            render: (a: boolean) => <StatusBadge tone={a ? 'green' : 'neutral'}>{a ? 'Hoạt động' : 'Đã khóa'}</StatusBadge>,
          },
          {
            title: 'Mật khẩu',
            dataIndex: 'mustChangePassword',
            width: 150,
            align: 'center',
            render: (m: boolean) => (m ? <StatusBadge tone="amber">Bắt buộc đổi</StatusBadge> : <span>—</span>),
          },
          {
            title: 'Thao tác',
            key: 'actions',
            width: 150,
            render: (_: unknown, record) => {
              const canReset = isSysAdmin;
              const roles = canManageRoles ? { key: 'roles', label: 'Phân quyền', onClick: () => openRoles(record) } : undefined;
              const reset = canReset ? { key: 'reset', label: 'Đặt lại mật khẩu', onClick: () => openReset(record) } : undefined;
              return <ActionCell name={record.fullName} primary={roles ?? reset} more={roles && reset ? [reset] : undefined} />;
            },
          },
        ]}
      />

      <Modal
        title="Cấp tài khoản đăng nhập"
        open={createOpen}
        onCancel={() => setCreateOpen(false)}
        onOk={() => createForm.submit()}
        confirmLoading={createMutation.isPending}
        okText="Tạo tài khoản"
        cancelText="Hủy"
      >
        <Form form={createForm} layout="vertical" initialValues={{ roles: [1] }} onFinish={(v) => createMutation.mutate(v)}>
          <Form.Item name="employeeId" label="Nhân sự" rules={[{ required: true, message: 'Chọn nhân sự.' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Chọn nhân sự chưa có tài khoản"
              options={employeesWithoutAccount.map((e) => ({
                value: e.id,
                label: `${e.code} — ${e.fullName} (${e.email})`,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="temporaryPassword"
            label="Mật khẩu tạm thời (12-128 ký tự)"
            rules={[
              { required: true, message: 'Nhập mật khẩu tạm thời.' },
              { min: 12, max: 128, message: 'Mật khẩu phải từ 12 đến 128 ký tự.' },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item name="roles" label="Vai trò">
            <Checkbox.Group
              options={[
                { label: <span><RoleTag kind="system" role="employee" /> mặc định</span>, value: 1, disabled: true },
                { label: <RoleTag kind="system" role="hrbp" />, value: 2 },
                { label: <RoleTag kind="system" role="head" />, value: 4, disabled: !canManageRoles },
                { label: <RoleTag kind="system" role="sysadmin" />, value: 8, disabled: !isSysAdmin },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Cập nhật vai trò — ${rolesTarget?.fullName ?? ''}`}
        open={Boolean(rolesTarget)}
        onCancel={() => setRolesTarget(null)}
        onOk={() => rolesForm.submit()}
        confirmLoading={rolesMutation.isPending}
        okText="Lưu thay đổi"
        cancelText="Hủy"
      >
        <Form form={rolesForm} layout="vertical" onFinish={(v) => rolesMutation.mutate(v)}>
          <Form.Item name="roles" label="Vai trò hệ thống">
            <Checkbox.Group
              options={[
                { label: <span><RoleTag kind="system" role="employee" /> mặc định</span>, value: 1, disabled: true },
                { label: <RoleTag kind="system" role="hrbp" />, value: 2 },
                { label: <RoleTag kind="system" role="head" />, value: 4 },
                { label: <RoleTag kind="system" role="sysadmin" />, value: 8, disabled: !isSysAdmin },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Đặt lại mật khẩu — ${resetTarget?.fullName ?? ''}`}
        open={Boolean(resetTarget)}
        onCancel={() => setResetTarget(null)}
        onOk={() => resetForm.submit()}
        confirmLoading={resetMutation.isPending}
        okText="Đặt lại mật khẩu"
        cancelText="Hủy"
      >
        <Form form={resetForm} layout="vertical" onFinish={(v) => resetMutation.mutate(v)}>
          <Form.Item
            name="temporaryPassword"
            label="Mật khẩu tạm thời mới (12-128 ký tự)"
            rules={[
              { required: true, message: 'Nhập mật khẩu tạm thời.' },
              { min: 12, max: 128, message: 'Mật khẩu phải từ 12 đến 128 ký tự.' },
            ]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>
    </ListLayout>
  );
}
