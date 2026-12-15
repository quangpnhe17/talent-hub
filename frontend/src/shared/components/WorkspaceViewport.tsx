import type { ReactNode } from 'react';

export type ViewportMode = 'list' | 'split' | 'scroll';

export default function WorkspaceViewport({
  mode = 'scroll',
  className,
  children,
}: {
  mode?: ViewportMode;
  className?: string;
  children: ReactNode;
}) {
  const modeClass = mode === 'list' ? 'th-list-page' : mode === 'split' ? 'th-list-page th-split-page' : 'th-scroll-page';
  return <div className={[modeClass, className].filter(Boolean).join(' ')}>{children}</div>;
}

export function WorkspaceScrollArea({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={['th-scroll-area', className].filter(Boolean).join(' ')}>{children}</div>;
}
