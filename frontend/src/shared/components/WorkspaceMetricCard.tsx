import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export type MetricTone = 'blue' | 'green' | 'orange' | 'purple' | 'red';

export default function WorkspaceMetricCard({
  label,
  value,
  description,
  icon,
  tone = 'blue',
  to,
}: {
  label: string;
  value: ReactNode;
  description?: ReactNode;
  icon: ReactNode;
  tone?: MetricTone;
  to?: string;
}) {
  const content = (
    <>
      <span className="th-metric-icon" data-tone={tone} aria-hidden="true">
        {icon}
      </span>
      <span className="th-metric-body">
        <b>{label}</b>
        <strong className="th-num">{value}</strong>
        {description && <small>{description}</small>}
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="th-panel th-metric-card th-metric-link">
        {content}
      </Link>
    );
  }

  return <section className="th-panel th-metric-card">{content}</section>;
}
