import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/app/AuthContext';
import EmployeeTrackingView from '@/features/employees/EmployeeTrackingView';

export default function MyResultsPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const cycleId = params.get('cycleId') ?? undefined;
  const tab = (params.get('tab') as 'results' | 'history' | 'development' | 'projects' | null) ?? 'results';

  if (!user) return null;
  return <EmployeeTrackingView employeeId={user.employeeId} initialCycleId={cycleId} initialTab={tab} />;
}
