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

/** Trạng thái sort phía server: field = key/dataIndex của cột, order mặc định của trang đặt ở nơi gọi. */
export type ServerSort = { field?: string; order?: 'asc' | 'desc'; onChange: (field?: string, order?: 'asc' | 'desc') => void };
const columnField = (c?: { key?: unknown; dataIndex?: unknown }) => String(c?.key ?? (Array.isArray(c?.dataIndex) ? c.dataIndex.join('.') : c?.dataIndex));
const isActionColumn = (c: { key?: unknown; title?: unknown }) => c.key === 'actions' || c.title === 'Thao tác';

/** Ghim cột đầu + cột thao tác; áp trạng thái sort phía server cho cột `sorter: true`. Không tự bật sort cho cột nào. */
function prepareColumns<Row extends object>(columns: ColumnsType<Row> | undefined, stickyFirst: boolean, sort?: ServerSort): ColumnsType<Row> | undefined {
  if (!columns) return undefined;
  const sortable = (cols: ColumnsType<Row>): ColumnsType<Row> => cols.map((col) => {
    if ('children' in col && Array.isArray(col.children)) return { ...col, children: sortable(col.children) };
    const leaf = col as ColumnType<Row>;
    if (leaf.sorter === undefined) return col;
    const base = { ...leaf, showSorterTooltip: false };
    if (leaf.sorter !== true) return base;
    // sorter === true: sắp xếp phía server, trạng thái do trang quản lý qua prop `sort`.
    const field = columnField(leaf);
    return { ...base, sortOrder: sort?.field === field ? (sort.order === 'desc' ? 'descend' : 'ascend') : null } as ColumnType<Row>;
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
 * - Sắp xếp: mặc định TẮT. Chỉ cột khai báo `sorter` mới có biểu tượng sort (dùng helper ở `./sorters`).
 *   Bảng phân trang server: khai báo `sorter: true` + truyền `sort` để sort toàn bộ tập dữ liệu ở backend.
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
  sort,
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
  sort?: ServerSort;
  stickyFirst?: boolean;
  /** Thêm cột STT (#) đầu bảng, đánh số liên tục qua các trang. */
  showIndex?: boolean;
}) {
  const inList = useInListLayout();
  const baseCols = useMemo(() => prepareColumns(columns, stickyFirst, sort), [columns, stickyFirst, sort]);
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
          onChange={(pg, f, sorter, extra) => {
            const one = Array.isArray(sorter) ? sorter[0] : sorter;
            if (sort && extra.action === 'sort') sort.onChange(one?.order ? columnField(one.column) : undefined, one?.order ? (one.order === 'descend' ? 'desc' : 'asc') : undefined);
            props.onChange?.(pg, f, sorter, extra);
          }}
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
