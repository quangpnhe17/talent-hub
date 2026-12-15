import type { ReactNode } from 'react';

export type PillTone = 'green' | 'blue' | 'amber' | 'red' | 'purple' | 'neutral';

export function mapAntColorToTone(color?: string): PillTone {
  switch (color) {
    case 'green':
    case 'success':
      return 'green';
    case 'blue':
    case 'geekblue':
    case 'cyan':
    case 'processing':
      return 'blue';
    case 'orange':
    case 'gold':
    case 'warning':
      return 'amber';
    case 'red':
    case 'error':
      return 'red';
    case 'purple':
      return 'purple';
    default:
      return 'neutral';
  }
}

export default function WorkspaceStatusPill({
  tone = 'neutral',
  children,
}: {
  tone?: PillTone;
  children: ReactNode;
}) {
  return (
    <span className="th-pill" data-tone={tone}>
      {children}
    </span>
  );
}
