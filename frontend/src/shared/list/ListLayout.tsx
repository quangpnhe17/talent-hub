import { createContext, useContext, type ReactNode } from 'react';
import { Tabs, type TabsProps } from 'antd';

const ListLayoutContext = createContext(false);
export const useInListLayout = () => useContext(ListLayoutContext);

/**
 * Khung màn danh sách, thứ tự cố định:
 * PageHeader (breadcrumb, tiêu đề, nút chính) → PageTabs → FilterBar → DataTable (gồm phân trang).
 * Chiều cao khớp viewport; chỉ bảng cuộn bên trong, không cuộn cả trang.
 */
export default function ListLayout({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ListLayoutContext.Provider value>
      <div className={['th-list-page', className].filter(Boolean).join(' ')}>{children}</div>
    </ListLayoutContext.Provider>
  );
}

/** Tab phân chia luồng nghiệp vụ; `count` hiển thị trong ngoặc như "Mục tiêu của tôi (2)". */
export function PageTabs({ items, activeKey, onChange }: {
  items: { key: string; label: ReactNode; icon?: ReactNode; count?: number; hidden?: boolean }[];
  activeKey: string;
  onChange: (key: string) => void;
}) {
  const tabItems: TabsProps['items'] = items.filter((i) => !i.hidden).map((i) => ({
    key: i.key,
    icon: i.icon,
    label: i.count === undefined ? i.label : <>{i.label} ({i.count})</>,
  }));
  return <Tabs className="th-page-tabs" activeKey={activeKey} onChange={onChange} items={tabItems} />;
}
