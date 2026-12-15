import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pagination, Select, Table, type TableProps } from 'antd';
import type { ColumnsType, ColumnType } from 'antd/es/table';
import { EmptyState, ErrorState, LoadingState } from './states';
import { useInListLayout } from './ListLayout';

export type PaginationConfig = {
  current?: number;
  pageSize?: number;
  total?: number;
  onChange?: (page: number, pageSize: number) => void;
  pageSizeOptions?: number[];
  /** Giữ để tương thích mã cũ (antd); bỏ qua. */
  showTotal?: (total: number, range: [number, number]) => ReactNode;
  showSizeChanger?: boolean;
  hideOnSinglePage?: boolean;
};

const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];

function getValueByPath(record: unknown, path: ColumnType<unknown>['dataIndex']): unknown {
  if (record == null || path == null) return undefined;
  const keys = Array.isArray(path) ? path : [path];
  return keys.reduce<unknown>((acc, key) => (acc != null && typeof acc === 'object' ? (acc as Record<string, unknown>)[String(key)] : undefined), record);
}

function compareValues(a: unknown, b: unknown): number {
  const aEmpty = a === null || a === undefined || a === '';
  const bEmpty = b === null || b === undefined || b === '';
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), 'vi', { numeric: true, sensitivity: 'base' });
}

const isActionColumn = (c: { key?: unknown; title?: unknown }) => c.key === 'actions' || c.title === 'Thao tác';

/** Sorter mặc định cho cột có dataIndex; ghim cột đầu và cột thao tác khi bảng rộng. */
function prepareColumns<Row extends object>(columns: ColumnsType<Row> | undefined, stickyFirst: boolean): ColumnsType<Row> | undefined {
  if (!columns) return undefined;
  const sortable = (cols: ColumnsType<Row>): ColumnsType<Row> => cols.map((col) => {
    if ('children' in col && Array.isArray(col.children)) return { ...col, children: sortable(col.children) };
    const leaf = col as ColumnType<Row>;
    if (leaf.sorter !== undefined || leaf.dataIndex === undefined) return col;
    return { ...leaf, sorter: (a: Row, b: Row) => compareValues(getValueByPath(a, leaf.dataIndex), getValueByPath(b, leaf.dataIndex)), showSorterTooltip: false };
  });
  return sortable(columns).map((col, i, all) => {
    const leaf = col as ColumnType<Row>;
    if (leaf.fixed !== undefined) return col;
    if (isActionColumn(leaf)) return { ...leaf, fixed: 'right', align: leaf.align ?? 'center' } as ColumnType<Row>;
    if (stickyFirst && i === 0 && all.length > 4) return { ...leaf, fixed: 'left' } as ColumnType<Row>;
    return col;
  });
}

/** Thanh phân trang cố định dưới bảng: bên trái số bản ghi, bên phải số dòng/trang + điều hướng. */
export function TablePagination({ page, pageSize, total, unit = 'mục', pageSizeOptions, onChange }: {
  page: number;
  pageSize: number;
  total: number;
  unit?: string;
  /** Bỏ trống: dùng bộ mặc định; false: ẩn bộ chọn (màn phân trang server cố định kích thước). */
  pageSizeOptions?: number[] | false;
  onChange: (page: number, pageSize: number) => void;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <div className="th-pager">
      <span className="th-pager-info th-num">Hiển thị {from} – {to} trên {total} {unit}</span>
      <div className="th-pager-controls">
        {pageSizeOptions !== false && (
          <>
            <span className="th-pager-size-label">Số dòng/trang</span>
            <Select
              className="th-pager-size"
              value={pageSize}
              onChange={(s) => onChange(1, s)}
              options={(pageSizeOptions ?? DEFAULT_PAGE_SIZES).map((n) => ({ value: n, label: String(n) }))}
              popupMatchSelectWidth={false}
              aria-label="Số dòng mỗi trang"
            />
          </>
        )}
        <Pagination current={page} pageSize={pageSize} total={total} showSizeChanger={false} onChange={(p) => onChange(p, pageSize)} />
      </div>
    </div>
  );
}

/**
 * Bảng dữ liệu dùng chung cho mọi màn danh sách.
 * - Kẻ ngang/dọc mảnh, header xám xanh cố định khi cuộn nội bộ, cột đầu + cột thao tác được ghim.
 * - Phân trang: truyền `pagination={{ current, pageSize, total, onChange }}` cho phân trang phía server,
 *   bỏ trống để tự phân trang phía client (20 dòng/trang), `false` để tắt.
 * - Sắp xếp phía client cho mọi cột có `dataIndex` (cột truyền `sorter` riêng thì giữ nguyên).
 * - Có sẵn loading / empty / error.
 */
export default function DataTable<Row extends object>({
  columns,
  dataSource,
  loading,
  error,
  retry,
  emptyMessage,
  emptyHint,
  emptyAction,
  unit,
  showIndex,
  pagination,
  stickyFirst = true,
  className,
  scroll,
  locale,
  ...props
}: Omit<TableProps<Row>, 'pagination'> & {
  error?: unknown;
  retry?: () => void;
  /** Nêu cụ thể dữ liệu nào chưa có, VD: "Chưa có mục tiêu phát triển nào". */
  emptyMessage?: ReactNode;
  emptyHint?: ReactNode;
  emptyAction?: ReactNode;
  unit?: string;
  pagination?: false | PaginationConfig;
  stickyFirst?: boolean;
  /** Thêm cột STT (#) đầu bảng, đánh số liên tục qua các trang. */
  showIndex?: boolean;
}) {
  const inList = useInListLayout();
  const baseCols = useMemo(() => prepareColumns(columns, stickyFirst), [columns, stickyFirst]);
  const controlled = pagination !== false && pagination?.current !== undefined && pagination?.total !== undefined;
  const [localPage, setLocalPage] = useState(1);
  const [localSize, setLocalSize] = useState(pagination ? pagination.pageSize ?? 20 : 20);
  const [pageSizeSeen, setPageSizeSeen] = useState(0);
  const data = dataSource ?? [];
  const total = controlled ? pagination.total! : data.length;
  const pageSize = controlled ? pagination.pageSize ?? 20 : localSize;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(controlled ? pagination.current! : localPage, lastPage);

  // Quay về trang 1 khi bộ lọc làm đổi số bản ghi (chế độ client).
  useEffect(() => {
    if (!controlled && total !== pageSizeSeen) { setPageSizeSeen(total); setLocalPage(1); }
  }, [controlled, total, pageSizeSeen]);

  const handlePage = (p: number, s: number) => {
    if (controlled) pagination.onChange?.(p, s);
    else { setLocalPage(p); setLocalSize(s); }
  };

  const cols = useMemo(() => {
    if (!showIndex || !baseCols) return baseCols;
    const indexCol: ColumnType<Row> = { title: '#', key: '__index', width: 56, align: 'center', fixed: baseCols.length > 4 ? 'left' : undefined, render: (_v, _r, i) => <span className="th-num">{(page - 1) * pageSize + i + 1}</span> };
    return [indexCol, ...baseCols];
  }, [showIndex, baseCols, page, pageSize]);

  if (error) return <div className="th-dt"><ErrorState error={error} retry={retry} /></div>;
  const showSkeleton = Boolean(loading) && data.length === 0;
  return (
    <div className={['th-dt', inList ? 'th-dt-fill' : 'th-dt-embedded', className].filter(Boolean).join(' ')}>
      {showSkeleton ? <LoadingState /> : (
        <Table<Row>
          bordered
          size="small"
          {...props}
          loading={loading}
          dataSource={dataSource}
          columns={cols}
          pagination={pagination === false || (!inList && pagination === undefined && total <= pageSize) ? false : { current: page, pageSize, total: controlled ? total : undefined, className: 'th-dt-hidden-pager', showSizeChanger: false }}
          locale={{ emptyText: <EmptyState message={emptyMessage} hint={emptyHint} action={emptyAction} />, ...locale }}
          scroll={{ x: 'max-content', ...scroll }}
        />
      )}
      {pagination !== false && !showSkeleton && !(!inList && pagination === undefined && total <= pageSize) && (
        <TablePagination page={page} pageSize={pageSize} total={total} unit={unit} pageSizeOptions={controlled ? pagination.pageSizeOptions ?? false : pagination?.pageSizeOptions} onChange={handlePage} />
      )}
    </div>
  );
}
