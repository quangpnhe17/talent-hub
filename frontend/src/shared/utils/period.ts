import type { AssessmentSource, CycleDto } from '@/shared/types/api';

export type Quarter = 1 | 2 | 3 | 4;

/** Kỳ đánh giá theo quý, suy ra từ ngày bắt đầu quan sát (không phụ thuộc cách đặt tên kỳ). */
export function cyclePeriod(cycle: Pick<CycleDto, 'observationStart'>): { year: number; quarter: Quarter } {
  const [y, m] = cycle.observationStart.split('-').map(Number);
  return { year: y, quarter: (Math.floor((m - 1) / 3) + 1) as Quarter };
}

export function findCycle<T extends Pick<CycleDto, 'observationStart'>>(
  cycles: T[] | undefined,
  year: number,
  quarter: number,
): T | undefined {
  return cycles?.find((c) => {
    const p = cyclePeriod(c);
    return p.year === year && p.quarter === quarter;
  });
}

export function periodLabel(year: number, quarter: number) {
  return `Q${quarter}/${year}`;
}

/** Nhãn ngắn của vai trò đánh giá, dùng trong bảng/pill để không tràn cột. */
export const SOURCE_SHORT_LABEL: Record<AssessmentSource, string> = {
  PM: 'PM',
  TL: 'Team Leader',
  Head: 'BU Head',
  Mentor: 'Mentor',
  Self: 'Tự đánh giá',
};

/** Quý của một bản ghi: ưu tiên tên kỳ ("Q3/2026"), nếu không có thì dùng ngày. */
export function periodOf(cycleName?: string | null, date?: string | null): { year: number; quarter: Quarter } | null {
  const m = cycleName?.match(/Q([1-4])\/(\d{4})/);
  if (m) return { year: Number(m[2]), quarter: Number(m[1]) as Quarter };
  return date ? cyclePeriod({ observationStart: date }) : null;
}

export function inPeriod(p: { year: number; quarter: number } | null, year: number, quarter: number) {
  return quarter === 0 || (p !== null && p.year === year && p.quarter === quarter);
}
