import type { ReactNode } from 'react';
import { ArrowLeftOutlined, HomeOutlined } from '@ant-design/icons';
import { Breadcrumb } from 'antd';
import { Link, useNavigate } from 'react-router-dom';
import { resolveListBackPath } from '@/shared/hooks/useListQueryState';

export type BreadcrumbItem = {
  label: string;
  to?: string;
};

export default function WorkspacePageHeader({
  title,
  subtitle,
  actions,
  breadcrumbs,
  backTo,
  backLabel = 'Quay lại',
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  backTo?: string | -1;
  backLabel?: string;
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo === -1) {
      navigate(-1);
    } else if (typeof backTo === 'string') {
      navigate(resolveListBackPath(backTo));
    }
  };

  return (
    <div className="th-page-header-wrap">
      {(backTo !== undefined || (breadcrumbs && breadcrumbs.length > 0)) && (
        <nav className="th-page-nav" aria-label="Điều hướng phân cấp">
          {backTo !== undefined && (
            <button type="button" className="th-back-btn" onClick={handleBack}>
              <ArrowLeftOutlined />
              <span>{backLabel}</span>
            </button>
          )}
          {breadcrumbs && breadcrumbs.length > 0 && (
            <Breadcrumb
              className="th-breadcrumb"
              items={[{ title: <Link to="/" aria-label="Trang chủ"><HomeOutlined className="th-breadcrumb-home" /></Link> }, ...breadcrumbs.map((item) => ({
                title: item.to ? <Link to={resolveListBackPath(item.to)}>{item.label}</Link> : <span>{item.label}</span>,
              }))]}
            />
          )}
        </nav>
      )}
      <header className="th-page-header">
        <div>
          <h1 className="th-page-title">{title}</h1>
          {subtitle && <div className="th-page-subtitle">{subtitle}</div>}
        </div>
        {actions && <div className="th-page-actions">{actions}</div>}
      </header>
    </div>
  );
}
