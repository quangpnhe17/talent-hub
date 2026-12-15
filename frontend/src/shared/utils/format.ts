import dayjs from 'dayjs';

export function initials(name?: string) {
  return name?.trim().split(/\s+/).slice(-2).map((part) => part[0]).join('').toUpperCase() || 'TH';
}

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const d = dayjs(value);
  return d.isValid() ? d.format('DD/MM/YYYY') : value;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const d = dayjs(value);
  return d.isValid() ? d.format('DD/MM/YYYY HH:mm') : value;
}

export function formatScore(value?: number | null): string {
  if (value === null || value === undefined) return '—';
  return value.toFixed(2);
}

export function formatPercent(ratio?: number | null): string {
  if (ratio === null || ratio === undefined) return '—';
  return `${(ratio * 100).toFixed(0)}%`;
}

export function formatRolesMask(mask?: number | null): string[] {
  if (!mask) return [];
  const roles: string[] = [];
  if ((mask & 8) === 8) roles.push('Quản trị hệ thống');
  if ((mask & 4) === 4) roles.push('Trưởng phòng ban');
  if ((mask & 2) === 2) roles.push('Nhân sự (HRBP)');
  if ((mask & 1) === 1) roles.push('Nhân viên');
  return roles;
}
