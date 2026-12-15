import { useState, type ReactNode } from 'react';
import { Button, Input, Select, Switch, type SelectProps } from 'antd';
import { DownOutlined, ReloadOutlined, SearchOutlined, UpOutlined } from '@ant-design/icons';

/** Một bộ lọc: nhãn phía trên, điều khiển cao 38px. `grow` cho phép giãn (ô tìm kiếm). */
export function FilterField({ label, grow, children }: { label?: ReactNode; grow?: boolean; children: ReactNode }) {
  return (
    <div className={grow ? 'th-ff th-ff-grow' : 'th-ff'}>
      <label className="th-ff-label">{label ?? ' '}</label>
      {children}
    </div>
  );
}

/** Ô tìm kiếm có icon bên trong, lọc ngay khi gõ, không có nút tìm kiếm riêng. */
export function SearchField({ value, onChange, placeholder = 'Tìm kiếm...', label }: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label?: ReactNode;
}) {
  return (
    <FilterField label={label} grow>
      <Input allowClear value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} prefix={<SearchOutlined />} aria-label={typeof placeholder === 'string' ? placeholder : 'Tìm kiếm'} />
    </FilterField>
  );
}

/** Select lọc: mặc định "Tất cả", không có nút xóa (đã có "Đặt lại"). */
export function SelectFilter({ label, allLabel = 'Tất cả', options, value, onChange, width = 170 }: {
  label: ReactNode;
  allLabel?: string;
  options: NonNullable<SelectProps['options']>;
  value?: string;
  onChange: (v: string) => void;
  width?: number;
}) {
  return (
    <FilterField label={label}>
      <Select style={{ width }} value={value || ''} onChange={onChange} options={[{ value: '', label: allLabel }, ...options]} />
    </FilterField>
  );
}

export function ToggleFilter({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <FilterField>
      <span className="th-ff-toggle"><Switch checked={checked} onChange={onChange} /><span>{label}</span></span>
    </FilterField>
  );
}

/**
 * Thanh tìm kiếm + bộ lọc một hàng, tự xuống dòng theo bề rộng.
 * `advanced`: các trường ít dùng, thu gọn sau nút "Bộ lọc nâng cao".
 * Nút "Đặt lại" chỉ cần khi có bộ lọc đang bật (`dirty`).
 */
export function FilterBar({ children, advanced, onReset, dirty = true }: {
  children: ReactNode;
  advanced?: ReactNode;
  onReset?: () => void;
  dirty?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="th-fb">
      <div className="th-fb-row">
        {children}
        {advanced && (
          <FilterField>
            <Button type="text" icon={open ? <UpOutlined /> : <DownOutlined />} onClick={() => setOpen((v) => !v)} aria-expanded={open}>Bộ lọc nâng cao</Button>
          </FilterField>
        )}
        {onReset && (
          <FilterField>
            <Button icon={<ReloadOutlined />} onClick={onReset} disabled={!dirty}>Đặt lại</Button>
          </FilterField>
        )}
      </div>
      {advanced && open && <div className="th-fb-row th-fb-advanced">{advanced}</div>}
    </div>
  );
}
