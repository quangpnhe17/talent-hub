import type { ReactNode } from 'react';
import { WarningOutlined } from '@ant-design/icons';

/**
 * Thông báo "chưa có dữ liệu" rõ ràng: nói cụ thể thiếu gì (và nên làm gì),
 * thay vì để bảng trống hoặc chỉ hiện "(0)".
 */
export default function WorkspaceMissing({ what, hint }: { what: ReactNode; hint?: ReactNode }) {
  return (
    <div role="status" style={{ padding: '14px 8px', textAlign: 'center', color: '#92400e' }}>
      <WarningOutlined style={{ marginInlineEnd: 6 }} />
      <strong>{what}</strong>
      {hint && <div style={{ color: '#64748b', fontSize: 12.5, marginTop: 4 }}>{hint}</div>}
    </div>
  );
}
