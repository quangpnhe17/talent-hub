import WorkspaceTable from '@/shared/components/WorkspaceTable';
import WorkspacePageHeader from '@/shared/components/WorkspacePageHeader';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import WorkspaceStatusPill from '@/shared/components/WorkspaceStatusPill';
import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useMemo, useState } from 'react';
import { Button, Checkbox, Form, Input, Modal, Select, Space } from 'antd';
import { KeyOutlined, PlusOutlined, SafetyCertificateOutlined, SearchOutlined } from '@ant-design/icons';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/shared/api/http';
import type { EmployeeDto, PagedResult, UserAccountDto } from '@/shared/types/api';
import { formatRolesMask } from '@/shared/utils/format';
import { useAuth } from '@/app/AuthContext';
import { useListQueryState } from '@/shared/hooks/useListQueryState';

export default function AccountsPage() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user } = useAuth();
  const isHead = Boolean(user?.capabilities.isHead);
  const isSysAdmin = Boolean(user?.capabilities.isSysAdmin);
  const canManageRoles = isSysAdmin || isHead;
  const qc = useQueryClient();

  const defaults = useMemo(() => ({ search: '', page: '1' }), []);
  const [listState, setListState] = useListQueryState('/accounts', defaults);
  const search = listState.search;
  const page = Math.max(1, Number(listState.page) || 1);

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

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['users', { search, page, hasClientFilter }],
    queryFn: () => {
      const qs = new URLSearchParams({
        page: hasClientFilter ? '1' : String(page),
        pageSize: hasClientFilter ? '100' : '20',
      });
      if (search.trim()) qs.set('search', search.trim());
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

  return (
    <div className="th-list-page">
      <WorkspacePageHeader
        title="Quản lý Tài khoản & Phân quyền"
        subtitle="Cấp tài khoản đăng nhập, phân quyền vai trò hệ thống và đặt lại mật khẩu tạm thời."
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            Cấp tài khoản
          </Button>
        }
      />

      <div className="th-filter-bar">
        <Input
          placeholder="Tìm theo mã, họ tên, email..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setListState({ search: e.target.value, page: '1' })}
          style={{ width: 280 }}
          allowClear
        />
        <Select
          placeholder="Vai trò"
          allowClear
          style={{ width: 160 }}
          value={roleFilter}
          onChange={(v) => { setRoleFilter(v); setListState({ page: '1' }); }}
          options={[
            { value: 1, label: 'Nhân viên' },
            { value: 2, label: 'HRBP' },
            { value: 4, label: 'BU Head' },
            { value: 8, label: 'Quản trị hệ thống' },
          ]}
        />
        <Select
          placeholder="Trạng thái"
          allowClear
          style={{ width: 160 }}
          value={activeFilter}
          onChange={(v) => { setActiveFilter(v); setListState({ page: '1' }); }}
          options={[
            { value: 'active', label: 'Đang hoạt động' },
            { value: 'locked', label: 'Đã khóa' },
          ]}
        />
        <Select
          placeholder="Mật khẩu"
          allowClear
          style={{ width: 175 }}
          value={pwdFilter}
          onChange={(v) => { setPwdFilter(v); setListState({ page: '1' }); }}
          options={[
            { value: 'mustChange', label: 'Cần đổi mật khẩu' },
            { value: 'ok', label: 'Bình thường' },
          ]}
        />
      </div>

      <section className="th-panel th-table-surface">
        <WorkspaceTable<UserAccountDto>
          rowKey="id"
          size="small"
          loading={isLoading}
          error={error}
          retry={() => refetch()}
          dataSource={filteredUsers}
          pagination={
            hasClientFilter
              ? { pageSize: 20, showTotal: (t) => `Tổng ${t} tài khoản` }
              : {
                  current: page,
                  pageSize: 20,
                  total: data?.total ?? 0,
                  onChange: (p) => setListState({ page: String(p) }),
                  showTotal: (t) => `Tổng ${t} tài khoản`,
                }
          }
          columns={[
            { title: 'Mã NV', dataIndex: 'employeeCode', width: 100, render: (v: string) => <strong>{v}</strong> },
            {
              title: 'Họ tên',
              dataIndex: 'fullName',
              render: (name: string, _, idx) => (
                <span className="th-person-cell-plain">
                  <WorkspaceAvatar className="th-avatar-circle" name={name} tone={idx % 5} />
                  {name}
                </span>
              ),
            },
            { title: 'Email', dataIndex: 'email' },
            {
              title: 'Vai trò',
              dataIndex: 'rolesMask',
              render: (mask: number) => (
                <Space size={6} wrap>
                  {formatRolesMask(mask).map((r) => (
                    <WorkspaceStatusPill
                      key={r}
                      tone={
                        r === 'Quản trị hệ thống'
                          ? 'purple'
                          : r === 'Trưởng phòng ban'
                            ? 'blue'
                            : r === 'Nhân sự (HRBP)'
                              ? 'green'
                              : 'neutral'
                      }
                    >
                      {r}
                    </WorkspaceStatusPill>
                  ))}
                </Space>
              ),
            },
            {
              title: 'Trạng thái TK',
              dataIndex: 'active',
              width: 130,
              render: (a: boolean) => (
                <WorkspaceStatusPill tone={a ? 'green' : 'neutral'}>
                  {a ? 'Hoạt động' : 'Đã khóa'}
                </WorkspaceStatusPill>
              ),
            },
            {
              title: 'Yêu cầu đổi MK',
              dataIndex: 'mustChangePassword',
              width: 145,
              render: (m: boolean) => (m ? <WorkspaceStatusPill tone="amber">Bắt buộc đổi</WorkspaceStatusPill> : '—'),
            },
            {
              title: 'Thao tác',
              width: 90,
              render: (_, record) => (
                <Space size={0}>
                  {canManageRoles && (
                    <WorkspaceActionIcon
                      title="Phân quyền"
                      icon={<SafetyCertificateOutlined />}
                      onClick={() => {
                        setRolesTarget(record);
                        const bits: number[] = [1];
                        if ((record.rolesMask & 2) === 2) bits.push(2);
                        if ((record.rolesMask & 4) === 4) bits.push(4);
                        if ((record.rolesMask & 8) === 8) bits.push(8);
                        rolesForm.setFieldsValue({ roles: bits });
                      }}
                    />
                  )}
                  {(isSysAdmin || ((record.rolesMask & 8) === 0 && (isHead || (record.rolesMask & 4) === 0))) && (
                    <WorkspaceActionIcon
                      title="Đặt lại mật khẩu"
                      icon={<KeyOutlined />}
                      onClick={() => {
                        setResetTarget(record);
                        resetForm.resetFields();
                      }}
                    />
                  )}
                </Space>
              ),
            },
          ]}
        />
      </section>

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
                { label: 'Nhân viên (Mặc định)', value: 1, disabled: true },
                { label: 'Nhân sự (HRBP)', value: 2 },
                { label: 'Trưởng phòng ban (Head of Department)', value: 4, disabled: !canManageRoles },
                { label: 'Quản trị hệ thống (SysAdmin)', value: 8, disabled: !isSysAdmin },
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
                { label: 'Nhân viên (Mặc định)', value: 1, disabled: true },
                { label: 'Nhân sự (HRBP)', value: 2 },
                { label: 'Trưởng phòng ban (Head of Department)', value: 4 },
                { label: 'Quản trị hệ thống (SysAdmin)', value: 8, disabled: !isSysAdmin },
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
    </div>
  );
}
