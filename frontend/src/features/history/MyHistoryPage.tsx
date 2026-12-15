import { useAuth } from '@/app/AuthContext';
import EmployeeTrackingView from '@/features/employees/EmployeeTrackingView';

export default function MyHistoryPage() {
  const { user } = useAuth();
  if (!user) return null;
  return <EmployeeTrackingView employeeId={user.employeeId} initialTab="history" />;
}
