import { initials } from '@/shared/utils/format';

export default function WorkspaceAvatar({ name, className, tone }: {
  name: string;
  className?: string;
  tone?: number;
}) {
  return <i className={className} data-tone={tone} aria-hidden="true">{initials(name)}</i>;
}
