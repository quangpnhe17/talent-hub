import type { ReactNode } from 'react';
import { Button, Skeleton } from 'antd';
import { ExclamationCircleOutlined, InboxOutlined } from '@ant-design/icons';
import { ApiError } from '@/shared/api/http';
import ForbiddenPage from '@/shared/components/ForbiddenPage';

/** Trạng thái rỗng: nói rõ thiếu dữ liệu gì và (nếu có) nên làm gì tiếp. */
export function EmptyState({ message = 'Chưa có dữ liệu.', hint, action }: { message?: ReactNode; hint?: ReactNode; action?: ReactNode }) {
  return (
    <div className="th-state" role="status">
      <InboxOutlined className="th-state-icon" />
      <strong>{message}</strong>
      {hint && <span>{hint}</span>}
      {action}
    </div>
  );
}

/** Lỗi tải danh sách; 403 chuyển sang trang không đủ quyền, 404 hiển thị thông tin. */
export function ErrorState({ error, message = 'Không thể tải danh sách.', retry }: { error?: unknown; message?: ReactNode; retry?: () => void }) {
  if (error instanceof ApiError && error.status === 403) return <ForbiddenPage />;
  const notFound = error instanceof ApiError && error.status === 404;
  return (
    <div className="th-state th-state-error" role="alert">
      <ExclamationCircleOutlined className="th-state-icon" />
      <strong>{notFound ? 'Không tìm thấy dữ liệu.' : message}</strong>
      {!notFound && retry && <Button size="small" onClick={retry}>Thử lại</Button>}
    </div>
  );
}

export function LoadingState({ rows = 6 }: { rows?: number }) {
  return (
    <div className="th-state-loading" aria-busy="true" aria-label="Đang tải">
      <Skeleton active title={false} paragraph={{ rows, width: '100%' }} />
    </div>
  );
}
