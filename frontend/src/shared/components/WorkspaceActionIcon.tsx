import type { ReactNode } from 'react';
import { Button, Tooltip } from 'antd';
import { Link } from 'react-router-dom';

/**
 * Thao tác trong bảng dạng icon gọn; tên hành động hiển thị qua tooltip
 * và được giữ làm aria-label (trình đọc màn hình, e2e test).
 */
export default function WorkspaceActionIcon({
  title,
  icon,
  onClick,
  to,
  danger,
  disabled,
  loading,
  testId,
}: {
  title: string;
  icon: ReactNode;
  onClick?: () => void;
  to?: string;
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  testId?: string;
}) {
  if (to && !disabled) {
    return (
      <Tooltip title={title}>
        <Link to={to} aria-label={title} data-testid={testId} className="th-action-icon">
          {icon}
        </Link>
      </Tooltip>
    );
  }
  return (
    <Tooltip title={title}>
      <Button
        type="text"
        size="small"
        aria-label={title}
        data-testid={testId}
        icon={icon}
        danger={danger}
        disabled={disabled}
        loading={loading}
        onClick={onClick}
      />
    </Tooltip>
  );
}
