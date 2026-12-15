import type { ResultSummaryDto } from '@/shared/types/api';
import EmployeeTrackingView from '@/features/employees/EmployeeTrackingView';

export default function HeadReviewDetail({
  row,
  bulkPending = false,
  onCalibrated,
}: {
  row: ResultSummaryDto;
  bulkPending?: boolean;
  onCalibrated?: () => void;
  fullDetail?: boolean;
}) {
  return (
    <EmployeeTrackingView
      employeeId={row.employeeId}
      initialCycleId={row.cycleId}
      initialTab="results"
      embedded
      bulkPending={bulkPending}
      onCalibrated={onCalibrated}
    />
  );
}
