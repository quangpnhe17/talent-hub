import { useWorkspaceFeedback } from '@/shared/components/useWorkspaceFeedback';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Drawer, Form, Grid, Input, Layout, Menu, Modal, Space, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import {
  AimOutlined, AppstoreOutlined, AuditOutlined, CalendarOutlined, CheckSquareOutlined, CloseOutlined, DashboardOutlined,
  FileProtectOutlined, FormOutlined, KeyOutlined, LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined,
  ProjectOutlined, RiseOutlined, SolutionOutlined, TeamOutlined, TrophyOutlined, UserOutlined, UserSwitchOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/app/AuthContext';
import { workspaceAccess } from './workspaceAccess';
import { apiRequest } from '@/shared/api/http';
import { useI18n } from '@/shared/i18n/I18nContext';
import type { CycleDto, PagedResult } from '@/shared/types/api';
import AppLogo from '@/shared/components/AppLogo';
import WorkspaceHeader from './WorkspaceHeader';

const SIDEBAR_STORAGE_KEY = 'th:sidebar:collapsed';

type GroupDef = {
  key: string;
  label: string;
  icon: React.ReactNode;
  children: NonNullable<MenuProps['items']>;
};

export default function MainLayout() {
  const { message, handleApiFormError } = useWorkspaceFeedback();
  const { user, logout, changePassword } = useAuth();
  const { locale, setLocale, t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mobile = !Grid.useBreakpoint().lg;
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const caps = user!.capabilities;
  const people = workspaceAccess.people(caps);
  const audit = workspaceAccess.audit(caps);

  const { data: cycles } = useQuery({
    queryKey: ['nav-cycles'],
    queryFn: () => apiRequest<PagedResult<CycleDto>>('/cycles?pageSize=10'),
    enabled: caps.isHead,
    staleTime: 60_000,
  });

  const path = pathname.replace(/\/$/, '') || '/';
  const [, section, id, view] = path.split('/');
  const scored = cycles?.items.find((cycle) => ['Reviewing', 'Approved', 'Published', 'Closed'].includes(cycle.status));
  const cycleId = section === 'cycles' && (view === 'nine-box' || view === 'results') ? id : scored?.id ??
    cycles?.items.find((cycle) => cycle.status !== 'Cancelled')?.id;
  const matrix = cycleId ? `/cycles/${cycleId}/nine-box` : '/cycles?tab=nine-box';
  const review = cycleId ? `/cycles/${cycleId}/results` : '/cycles?tab=results';

  const { navigation, groupKeys, activeGroupKey } = useMemo(() => {
    const personalTasks = {
      key: '/tasks',
      icon: <FormOutlined />,
      label: <Space size={6}>{t('NAV.TASKS')}<Badge count={caps.pendingTasksCount} size="small" color="#366de5" /></Space>,
    };

    const groups: GroupDef[] = [];
    if (people) {
      groups.push(
        {
          key: 'grp-people',
          label: 'QUẢN LÝ NHÂN SỰ',
          icon: <TeamOutlined />,
          children: [
            { key: '/employees', icon: <TeamOutlined />, label: t('NAV.EMPLOYEES') },
            ...(caps.isHrbp && !caps.isHead ? [{ key: '/accounts', icon: <UserSwitchOutlined />, label: 'Tài khoản' }] : []),
            { key: '/projects', icon: <ProjectOutlined />, label: t('NAV.PROJECTS') },
            { key: '/mentoring', icon: <SolutionOutlined />, label: t('NAV.MENTORING') },
          ],
        },
        {
          key: 'grp-assessment',
          label: 'ĐÁNH GIÁ NHÂN TÀI',
          icon: <CalendarOutlined />,
          children: [
            { key: '/cycles', icon: <CalendarOutlined />, label: t('NAV.CYCLES') },
            ...(caps.isHead ? [
              { key: matrix, icon: <AppstoreOutlined />, label: 'Ma trận 9-Box' },
              { key: review, icon: <CheckSquareOutlined />, label: 'Rà soát & phê duyệt' },
            ] : []),
          ],
        },
        {
          key: 'grp-development',
          label: 'PHÁT TRIỂN',
          icon: <RiseOutlined />,
          children: [{ key: '/reports', icon: <RiseOutlined />, label: caps.isHead ? 'Phát triển & báo cáo' : t('NAV.REPORTS') }],
        },
      );
    } else if (!audit) {
      groups.push({
        key: 'grp-personal',
        label: 'CÔNG VIỆC CÁ NHÂN',
        icon: <FormOutlined />,
        children: [
          personalTasks,
          { key: '/goals', icon: <AimOutlined />, label: t('NAV.GOALS') },
          { key: '/plans', icon: <FileProtectOutlined />, label: t('NAV.PLANS') },
          { key: '/my/results', icon: <TrophyOutlined />, label: t('NAV.MY_RESULTS') },
        ],
      });
      if (caps.isCurrentPmOrTl || caps.isCurrentMentor || caps.isCurrentMentee) {
        groups.push({
          key: 'grp-collab',
          label: 'PHỐI HỢP',
          icon: <ProjectOutlined />,
          children: [
            ...(caps.isCurrentPmOrTl ? [{ key: '/projects', icon: <ProjectOutlined />, label: t('NAV.PROJECTS') }] : []),
            ...(caps.isCurrentMentor || caps.isCurrentMentee ? [{ key: '/mentoring', icon: <SolutionOutlined />, label: t('NAV.MENTORING') }] : []),
          ],
        });
      }
    }
    if ((people || audit) && (caps.isHead || (caps.totalTasksCount ?? 0) > 0 || caps.pendingTasksCount > 0 || caps.isCurrentPmOrTl || caps.isCurrentMentor)) {
      groups.push({
        key: 'grp-tasks',
        label: 'CÁ NHÂN',
        icon: <FormOutlined />,
        children: [personalTasks],
      });
    }
    if (audit) {
      groups.push({
        key: 'grp-admin',
        label: 'QUẢN TRỊ HỆ THỐNG',
        icon: <AuditOutlined />,
        children: [
          { key: '/employees', icon: <TeamOutlined />, label: t('NAV.EMPLOYEES') },
          { key: '/accounts', icon: <UserSwitchOutlined />, label: t('NAV.ACCOUNTS') },
          { key: '/audit-logs', icon: <AuditOutlined />, label: t('NAV.AUDIT_LOGS') },
        ],
      });
    }

    let activeKey = section ? `/${section}` : '/';
    if (section === 'my') activeKey = '/my/results';
    if (caps.isHead) {
      if (section === 'cycles' && view === 'nine-box') activeKey = matrix;
      if (section === 'results' || (section === 'cycles' && view === 'results')) activeKey = review;
      if (section === 'plans' || section === 'goals') activeKey = '/reports';
    } else if (section === 'results') {
      activeKey = '/cycles';
    }

    const foundGroup = groups.find((g) => g.children.some((item) => item && 'key' in item && item.key === activeKey))?.key;
    const items: NonNullable<MenuProps['items']> = [
      { key: '/', icon: <DashboardOutlined />, label: t('NAV.DASHBOARD') },
      ...groups.map((g) => ({
        key: g.key,
        label: g.label,
        icon: !mobile && collapsed ? g.icon : undefined,
        children: g.children,
      })),
    ];

    return {
      navigation: items,
      groupKeys: groups.map((g) => g.key),
      activeGroupKey: foundGroup,
    };
  }, [audit, caps.isCurrentMentor, caps.isCurrentMentee, caps.isCurrentPmOrTl, caps.isHead, caps.isHrbp, caps.pendingTasksCount, collapsed, matrix, mobile, people, review, section, t, view]);

  const [openKeys, setOpenKeys] = useState<string[]>(groupKeys);

  // Sync open groups when role changes or active route changes (auto-open group containing active screen)
  useEffect(() => {
    setOpenKeys((prev) => {
      const valid = prev.filter((k) => groupKeys.includes(k));
      const base = valid.length > 0 ? valid : groupKeys;
      if (activeGroupKey && !base.includes(activeGroupKey)) {
        return [...base, activeGroupKey];
      }
      return base;
    });
  }, [activeGroupKey, groupKeys]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  let active = section ? `/${section}` : '/';
  if (section === 'my') active = '/my/results';
  if (caps.isHead) {
    if (section === 'cycles' && view === 'nine-box') active = matrix;
    if (section === 'results' || (section === 'cycles' && view === 'results')) active = review;
    if (section === 'plans' || section === 'mentoring' || section === 'goals') active = '/reports';
  } else if (section === 'results') {
    active = '/cycles';
  }

  const accountMenu: MenuProps['items'] = [
    { key: 'profile', icon: <UserOutlined />, label: 'Hồ sơ cá nhân', onClick: () => navigate(`/employees/${user!.employeeId}`) },
    ...(workspaceAccess.accounts(caps) && !audit ? [{
      key: 'accounts', icon: <UserSwitchOutlined />, label: t('NAV.ACCOUNTS'), onClick: () => navigate('/accounts'),
    }] : []),
    { key: 'password', icon: <KeyOutlined />, label: 'Đổi mật khẩu', onClick: () => setPasswordOpen(true) },
    { key: 'locale', label: locale === 'vi' ? 'English' : 'Tiếng Việt', onClick: () => setLocale(locale === 'vi' ? 'en' : 'vi') },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      danger: true,
      onClick: async () => {
        await logout();
        navigate('/login', { replace: true });
      },
    },
  ];

  const isCollapsed = !mobile && collapsed;

  const sidebar = (
    <div className="th-workspace-sidebar" data-collapsed={isCollapsed}>
      {mobile && <Button type="text" className="th-mobile-menu-close" aria-label="Đóng menu" icon={<CloseOutlined />} onClick={() => setMenuOpen(false)} />}
      <div className="th-sidebar-top">
        <Link className="th-workspace-brand" to="/" onClick={() => setMenuOpen(false)}>
          <AppLogo variant="sidebar" showText={!isCollapsed} />
          <small>{caps.isHead ? 'BU Management' : caps.isHrbp ? 'HR Operations' : audit ? 'System Admin' : 'My Workspace'}</small>
        </Link>
        {!mobile && (
          <Tooltip title={isCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'} placement="right">
            <Button
              type="text"
              className="th-sidebar-collapse-btn"
              aria-label={isCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
              data-testid="sidebar-collapse-toggle"
              icon={isCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleCollapsed}
            />
          </Tooltip>
        )}
      </div>
      <nav className="th-workspace-nav" aria-label="Điều hướng chính">
        <Menu
          theme="dark"
          mode="inline"
          inlineCollapsed={isCollapsed}
          selectedKeys={[active]}
          openKeys={isCollapsed ? undefined : openKeys}
          onOpenChange={(keys) => setOpenKeys(keys)}
          items={navigation}
          onClick={({ key }) => {
            navigate(key.startsWith('/cycles?') ? '/cycles' : key);
            setMenuOpen(false);
          }}
        />
      </nav>
    </div>
  );

  return (
    <Layout className="th-workspace">
      {!mobile && (
        <Layout.Sider width={276} collapsedWidth={76} collapsed={collapsed} trigger={null} className="th-workspace-sider">
          {sidebar}
        </Layout.Sider>
      )}
      {mobile && (
        <Drawer title="Điều hướng" placement="left" open={menuOpen} onClose={() => setMenuOpen(false)} width={276}
          styles={{ body: { padding: 0 }, header: { display: 'none' } }}>
          {sidebar}
        </Drawer>
      )}
      <Layout className="th-workspace-main">
        <WorkspaceHeader
          name={user?.fullName ?? ''}
          email={user?.email}
          role={caps.isHead ? 'BU Head' : caps.isHrbp ? 'HRBP' : audit ? 'SysAdmin' : 'Nhân viên'}
          mobile={mobile}
          openNavigation={() => setMenuOpen(true)}
          menu={accountMenu}
        />
        <Layout.Content className="th-workspace-content"><Outlet /></Layout.Content>
      </Layout>
      <Modal title="Đổi mật khẩu" open={passwordOpen} onCancel={() => setPasswordOpen(false)}
        onOk={() => form.submit()} confirmLoading={saving} okText="Cập nhật" cancelText="Hủy">
        <Form form={form} layout="vertical" onFinish={async ({ oldPassword, newPassword }) => {
          setSaving(true);
          try {
            await changePassword(oldPassword, newPassword);
            message.success(t('AUTH.PASSWORD_CHANGED'));
            setPasswordOpen(false);
            form.resetFields();
          } catch (error) {
            handleApiFormError(error, form);
          } finally {
            setSaving(false);
          }
        }}>
          <Form.Item name="oldPassword" label="Mật khẩu hiện tại" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu hiện tại.' }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item name="newPassword" label="Mật khẩu mới" rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu mới.' },
            { min: 12, max: 128, message: 'Mật khẩu phải từ 12 đến 128 ký tự.' },
          ]}>
            <Input.Password autoComplete="new-password" />
          </Form.Item>
        </Form>
      </Modal>
    </Layout>
  );
}
