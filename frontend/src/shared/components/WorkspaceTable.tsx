import { useMemo, type ReactNode } from 'react';
import { Table, type TableProps } from 'antd';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import WorkspaceQueryError from './WorkspaceQueryError';
import WorkspaceMissing from './WorkspaceMissing';

/**
 * Bảng dùng chung. Danh sách dài cuộn bên trong bảng (header cố định)
 * thay vì kéo dài cả trang. Truyền scroll={{ y: ... }} để đổi chiều cao.
 * Tự động hỗ trợ bấm vào tiêu đề cột để sắp xếp cho mọi cột có `dataIndex`
 * (trừ khi cột truyền `sorter: false` hoặc `sorter` riêng).
 */
export const WORKSPACE_TABLE_MAX_HEIGHT = 'max(320px, calc(100vh - 360px))';

function getValueByPath(record: unknown, path: ColumnType<unknown>['dataIndex']): unknown {
  if (record == null || path == null) return undefined;
  if (Array.isArray(path)) {
    return path.reduce<unknown>((acc, key) => (acc != null && typeof acc === 'object' ? (acc as Record<string, unknown>)[String(key)] : undefined), record);
  }
  return (record as Record<string, unknown>)[String(path)];
}

function compareTableValues(a: unknown, b: unknown): number {
  const aEmpty = a === null || a === undefined || a === '';
  const bEmpty = b === null || b === undefined || b === '';
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;

  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);

  const sa = String(a);
  const sb = String(b);
  return sa.localeCompare(sb, 'vi', { numeric: true, sensitivity: 'base' });
}

function enhanceSortableColumns<Row extends object>(columns?: ColumnsType<Row>): ColumnsType<Row> | undefined {
  if (!columns) return undefined;
  return columns.map((col) => {
    if ('children' in col && Array.isArray(col.children)) {
      return { ...col, children: enhanceSortableColumns(col.children) };
    }
    const leaf = col as ColumnType<Row>;
    if (leaf.sorter !== undefined || leaf.dataIndex === undefined) return col;
    return {
      ...leaf,
      sorter: (a: Row, b: Row) => compareTableValues(getValueByPath(a, leaf.dataIndex), getValueByPath(b, leaf.dataIndex)),
      showSorterTooltip: leaf.showSorterTooltip ?? true,
    };
  });
}

export default function WorkspaceTable<Row extends object>({
  className,
  columns,
  scroll,
  error,
  retry,
  emptyMessage,
  emptyHint,
  locale,
  ...props
}: TableProps<Row> & {
  error?: unknown;
  retry?: () => void;
  /** Nêu cụ thể dữ liệu nào chưa có, VD: "Đinh Bảo Linh chưa có mục tiêu phát triển nào". */
  emptyMessage?: ReactNode;
  emptyHint?: ReactNode;
}) {
  const enhancedColumns = useMemo(() => enhanceSortableColumns(columns), [columns]);

  if (error) return <WorkspaceQueryError error={error} message="Không thể tải danh sách." retry={retry} />;
  return (
    <Table<Row>
      {...props}
      columns={enhancedColumns}
      className={['th-workspace-table', className].filter(Boolean).join(' ')}
      locale={{
        emptyText: <WorkspaceMissing what={emptyMessage ?? 'Chưa có dữ liệu.'} hint={emptyHint} />,
        triggerAsc: 'Bấm để sắp xếp tăng dần',
        triggerDesc: 'Bấm để sắp xếp giảm dần',
        cancelSort: 'Bấm để hủy sắp xếp',
        ...locale,
      }}
      scroll={{ x: 'max-content', y: WORKSPACE_TABLE_MAX_HEIGHT, ...scroll }}
    />
  );
}
