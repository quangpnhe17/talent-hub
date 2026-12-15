import { Segmented, Select } from 'antd';

/** Bộ chọn Năm + Q1–Q4, dùng chung cho mọi màn theo kỳ đánh giá. */
export default function PeriodSwitcher({
  year,
  quarter,
  years,
  allowAll = false,
  onChange,
}: {
  year: number;
  quarter: number;
  years: number[];
  allowAll?: boolean;
  onChange: (next: { year: number; quarter: number }) => void;
}) {
  return (
    <div className="th-period-switcher">
      <label>
        <span>Năm</span>
        <Select
          value={year}
          style={{ width: 110 }}
          disabled={allowAll && quarter === 0}
          onChange={(y) => onChange({ year: y, quarter })}
          options={years.map((y) => ({ value: y, label: String(y) }))}
        />
      </label>
      <label>
        <span>Kỳ đánh giá</span>
        <Segmented
          value={quarter}
          onChange={(q) => onChange({ year, quarter: Number(q) })}
          options={[...(allowAll ? [0] : []), 1, 2, 3, 4].map((q) => ({ value: q, label: q === 0 ? 'Tất cả' : `Q${q}` }))}
        />
      </label>
    </div>
  );
}
