import { Alert, Button } from 'antd';
import { ApiError } from '@/shared/api/http';
import ForbiddenPage from './ForbiddenPage';

export default function WorkspaceQueryError({ error, message, retry }: { error?: unknown; message: string; retry?: () => void }) {
  if (error instanceof ApiError && error.status === 403) return <ForbiddenPage />;
  const notFound = error instanceof ApiError && error.status === 404;
  return <Alert className="th-query-state" type={notFound ? 'info' : 'error'} showIcon
    message={notFound ? 'Không tìm thấy dữ liệu.' : message}
    action={!notFound && retry ? <Button size="small" onClick={retry}>Thử lại</Button> : undefined} />;
}
