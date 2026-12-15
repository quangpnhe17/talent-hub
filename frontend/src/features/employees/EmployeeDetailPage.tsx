import { useParams, useSearchParams } from 'react-router-dom';
import EmployeeTrackingView from './EmployeeTrackingView';

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const cycleId = params.get('cycleId') ?? undefined;
  const tab = (params.get('tab') as 'profile' | 'results' | 'history' | 'development' | 'projects' | null) ?? 'results';

  if (!id) return null;
  return <EmployeeTrackingView employeeId={id} initialCycleId={cycleId} initialTab={tab} />;
}
