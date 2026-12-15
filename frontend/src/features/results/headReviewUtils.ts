import type { QueryClient } from '@tanstack/react-query';
import type { ResultSummaryDto } from '@/shared/types/api';

export function reviewTab(result: ResultSummaryDto) {
  if (result.status === 'Approved') return 'approved';
  return result.hasCalibration ? 'calibrated' : 'review';
}

export function canApprove(result: ResultSummaryDto, employeeId?: string) {
  return result.cycleStatus === 'Reviewing' && result.status !== 'Approved' &&
    result.employeeId !== employeeId && (result.summary?.trim().length ?? 0) >= 10;
}

export function refreshReview(queryClient: QueryClient, cycleId: string, resultIds: string[]) {
  return Promise.all([
    ...resultIds.map((id) => queryClient.invalidateQueries({ queryKey: ['result', id] })),
    queryClient.invalidateQueries({ queryKey: ['cycle-results', cycleId] }),
    queryClient.invalidateQueries({ queryKey: ['nine-box', cycleId] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['talent-report'] }),
    queryClient.invalidateQueries({ queryKey: ['development-overview'] }),
  ]);
}
