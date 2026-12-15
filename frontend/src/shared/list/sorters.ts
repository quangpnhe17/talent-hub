import { useState } from 'react';
import type { ServerSort } from './DataTable';
import type { SortOrder } from 'antd/es/table/interface';

/** Comparator cho cột `sorter` của DataTable. Giá trị rỗng luôn nằm cuối, bất kể chiều sắp xếp. */
const empty = (v: unknown) => v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v));

function make<T, V>(get: (r: T) => V, cmp: (a: NonNullable<V>, b: NonNullable<V>) => number) {
  return (a: T, b: T, order?: SortOrder) => {
    const x = get(a), y = get(b);
    const ex = empty(x), ey = empty(y);
    if (ex || ey) return ex && ey ? 0 : (ex ? 1 : -1) * (order === 'descend' ? -1 : 1);
    return cmp(x as NonNullable<V>, y as NonNullable<V>);
  };
}

/** Chữ: so sánh theo bảng chữ cái tiếng Việt, không phân biệt hoa/thường, số theo giá trị. */
export const sortText = <T,>(get: (r: T) => string | null | undefined) =>
  make(get, (a, b) => a.localeCompare(b, 'vi', { numeric: true, sensitivity: 'base' }));

/** Số: điểm, số lượng, tỷ lệ, % tiến độ. */
export const sortNumber = <T,>(get: (r: T) => number | null | undefined) => make(get, (a, b) => a - b);

/** Ngày/giờ: chuỗi ISO hoặc Date, so theo thời điểm thực. */
export const sortDate = <T,>(get: (r: T) => string | Date | null | undefined) =>
  make(get, (a, b) => new Date(a).getTime() - new Date(b).getTime());

/**
 * Trạng thái sort cho bảng phân trang phía server. `param` là giá trị gửi lên API (`field` hoặc `field_desc`);
 * đổi sort sẽ gọi `onChanged` (thường để về trang 1).
 */
export function useServerSort(onChanged?: () => void, initial?: { field: string; order: 'asc' | 'desc' }) {
  const [state, setState] = useState<{ field?: string; order?: 'asc' | 'desc' }>(initial ?? {});
  const sort: ServerSort = {
    ...state,
    onChange: (field, order) => {
      setState({ field, order });
      onChanged?.();
    },
  };
  const param = state.field ? state.field + (state.order === 'desc' ? '_desc' : '') : undefined;
  return { sort, param };
}
