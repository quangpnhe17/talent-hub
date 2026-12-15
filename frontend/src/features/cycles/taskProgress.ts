import type { AssessmentTaskDto as Task } from '@/shared/types/api';
export const roles = { PM: 'Project Manager', TL: 'Team Leader', Head: 'BU Head', Mentor: 'Mentor', Self: 'Tự đánh giá' };
export const normalize = (value: string) =>
  value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
export function taskProgress(tasks: Task[]) {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  const state = (t: Task) => {
    if (t.status === 'Submitted') return 'done' as const;
    if (t.status === 'Waived' || t.status === 'Superseded') return t.status;
    return t.status === 'Expired' || today > t.submissionEnd.slice(0, 10)
      ? ('late' as const)
      : ('pending' as const);
  };
  const active = tasks.filter((t) => t.status !== 'Waived' && t.status !== 'Superseded');
  const done = active.filter((t) => t.status === 'Submitted').length;
  const pending = active.length - done;
  const percent = active.length ? Math.round((100 * done) / active.length) : 0;

  return { active, done, pending, percent, state };
}
