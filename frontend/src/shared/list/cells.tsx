import type { ReactNode } from 'react';
import { Button, Dropdown, type MenuProps } from 'antd';
import {
  ArrowRightOutlined, CheckCircleOutlined, DeleteOutlined, EditOutlined, EyeOutlined, FormOutlined,
  KeyOutlined, MoreOutlined, PlusCircleOutlined, SafetyCertificateOutlined, StopOutlined, SwapOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import WorkspaceAvatar from '@/shared/components/WorkspaceAvatar';
import WorkspaceActionIcon from '@/shared/components/WorkspaceActionIcon';
import { formatDate } from '@/shared/utils/format';

export type StatusTone = 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'neutral';

/** Huy hiệu trạng thái: một bộ màu duy nhất cho toàn hệ thống. */
export function StatusBadge({ tone = 'neutral', icon, children }: { tone?: StatusTone; icon?: ReactNode; children: ReactNode }) {
  return <span className="th-badge" data-tone={tone}>{icon}{children}</span>;
}

/** Thanh tiến độ: xanh dương đang thực hiện, xanh lá khi 100%, đỏ khi quá hạn. */
export function ProgressCell({ percent, overdue }: { percent?: number | null; overdue?: boolean }) {
  const p = Math.max(0, Math.min(100, Math.round(percent ?? 0)));
  const tone = overdue ? 'red' : p >= 100 ? 'green' : 'blue';
  return (
    <div className="th-progress" data-tone={tone} role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100}>
      <span className="th-progress-track"><i style={{ width: `${p}%` }} /></span>
      <b className="th-num">{p}%</b>
    </div>
  );
}

/** Ngày dd/MM/yyyy; "—" khi không có. */
export function DateCell({ value }: { value?: string | null }) {
  return <span className="th-num">{formatDate(value)}</span>;
}

/**
 * Nhân sự ở cột đầu tiên: avatar + họ tên, dòng phụ là cấp bậc/vị trí.
 * Không ghép mã nhân viên vào tên.
 */
export function EmployeeCell({ name, subtitle, to, tone, avatar = true }: {
  name: string;
  subtitle?: ReactNode;
  to?: string;
  tone?: number;
  avatar?: boolean;
}) {
  const label = to ? <Link to={to} className="th-emp-name">{name}</Link> : <span className="th-emp-name">{name}</span>;
  return (
    <div className="th-emp">
      {avatar && <WorkspaceAvatar name={name} className="th-avatar-circle" tone={tone ?? (name.length % 5)} />}
      <div className="th-emp-text">
        {label}
        {subtitle && <small>{subtitle}</small>}
      </div>
    </div>
  );
}

export type ActionItem = { key: string; label: ReactNode; icon?: ReactNode; to?: string; onClick?: () => void; danger?: boolean; disabled?: boolean };

/** Quy tắc nhãn → icon. Hành động mới nên truyền `icon` riêng; không khớp quy tắc nào thì dùng mũi tên. */
const ICON_RULES: [RegExp, ReactNode][] = [
  [/^(xem|chi tiết|tiến độ|mentoring)/i, <EyeOutlined />],
  [/phân quyền/i, <SafetyCertificateOutlined />],
  [/mật khẩu/i, <KeyOutlined />],
  [/đánh giá|làm phiếu/i, <FormOutlined />],
  [/xóa/i, <DeleteOutlined />],
  [/vô hiệu|tạm ngưng|loại trừ|miễn trừ|kết thúc|đóng/i, <StopOutlined />],
  [/kích hoạt|xác nhận/i, <CheckCircleOutlined />],
  [/thay/i, <SwapOutlined />],
  [/phân công|phân bổ|tạo|thêm/i, <PlusCircleOutlined />],
  [/cập nhật|sửa|chỉnh|đổi|thiết lập/i, <EditOutlined />],
];

function primaryIcon(a: ActionItem): ReactNode {
  if (a.icon) return a.icon;
  const t = typeof a.label === 'string' ? a.label : '';
  return ICON_RULES.find(([re]) => re.test(t))?.[1] ?? <ArrowRightOutlined />;
}

/**
 * Thao tác cuối dòng: hành động chính hiện dạng icon (tên hành động nằm trong tooltip và aria-label),
 * hành động phụ gom vào menu ba chấm. Nhãn không phải chuỗi thì giữ dạng chữ.
 */
export function ActionCell({ primary, more, name, testId }: { primary?: ActionItem; more?: ActionItem[]; name?: string; testId?: string }) {
  const items: MenuProps['items'] = more?.map((a) => ({
    key: a.key,
    danger: a.danger,
    disabled: a.disabled,
    label: a.to ? <Link to={a.to}>{a.label}</Link> : a.label,
    onClick: a.onClick,
  }));
  return (
    <div className="th-actions">
      {primary && typeof primary.label === 'string' && (
        <WorkspaceActionIcon title={primary.label} icon={primaryIcon(primary)} to={primary.to} onClick={primary.onClick} danger={primary.danger} disabled={primary.disabled} testId={testId} />
      )}
      {primary && typeof primary.label !== 'string' && (primary.to && !primary.disabled
        ? <Link to={primary.to} className="th-action-primary" data-testid={testId}>{primary.label}</Link>
        : <Button type="link" size="small" className="th-action-primary" danger={primary.danger} disabled={primary.disabled} onClick={primary.onClick} data-testid={testId}>{primary.label}</Button>)}
      {items && items.length > 0 && (
        <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
          <Button type="text" size="small" className="th-action-more" icon={<MoreOutlined />} aria-label={name ? `Hành động cho ${name}` : 'Thao tác khác'} />
        </Dropdown>
      )}
    </div>
  );
}
