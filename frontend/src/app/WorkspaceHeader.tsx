import { Avatar, Button, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { DownOutlined, MenuOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import AppLogo from '@/shared/components/AppLogo';
import { initials } from '@/shared/utils/format';

type Props = {
  name: string;
  role: string;
  email?: string;
  mobile: boolean;
  openNavigation: () => void;
  menu: MenuProps['items'];
};

export default function WorkspaceHeader({ name, role, email, mobile, openNavigation, menu }: Props) {
  const items: MenuProps['items'] = [
    {
      key: 'identity',
      type: 'group',
      label: (
        <div className="th-header-identity">
          <strong>{name}</strong>
          <span>{role}</span>
          {email && <span>{email}</span>}
        </div>
      ),
    },
    { type: 'divider' },
    ...(menu ?? []),
  ];

  return (
    <header className="th-global-header">
      {mobile && <Button type="text" icon={<MenuOutlined />} aria-label="Mở menu" onClick={openNavigation} />}
      {mobile && <Link className="th-header-brand" to="/"><AppLogo variant="header" /></Link>}
      <div className="th-header-spacer" />
      <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
        <Button type="text" className="th-header-account" aria-label="Tài khoản" aria-haspopup="menu" data-testid="account-menu-trigger">
          <Avatar size={34}>{initials(name)}</Avatar>
          <span className="th-header-account-meta">
            <span className="th-header-account-name">{name}</span>
            <span className="th-header-account-role">{role}</span>
          </span>
          <DownOutlined />
        </Button>
      </Dropdown>
    </header>
  );
}
