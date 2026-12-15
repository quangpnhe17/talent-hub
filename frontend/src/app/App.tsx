import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/app/AuthContext';
import MainLayout from '@/app/MainLayout';
import ProtectedRoute from '@/app/ProtectedRoute';
import LoginPage from '@/features/auth/LoginPage';
import DashboardPage from '@/features/dashboard/DashboardPage';
import EmployeesPage from '@/features/employees/EmployeesPage';
import EmployeeDetailPage from '@/features/employees/EmployeeDetailPage';
import AccountsPage from '@/features/accounts/AccountsPage';
import ProjectsPage from '@/features/projects/ProjectsPage';
import ProjectDetailPage from '@/features/projects/ProjectDetailPage';
import MentoringHome from '@/features/mentoring/MentoringHome';
import MentoringDetailPage from '@/features/mentoring/MentoringDetailPage';
import GoalsPage from '@/features/goals/GoalsPage';
import GoalDetailPage from '@/features/goals/GoalDetailPage';
import CyclesPage from '@/features/cycles/CyclesPage';
import CycleSetupPage from '@/features/cycles/CycleSetupPage';
import CycleProgressPage from '@/features/cycles/CycleProgressPage';
import MyTasksPage from '@/features/tasks/MyTasksPage';
import TaskFormPage from '@/features/tasks/TaskFormPage';
import CycleResultsPage from '@/features/results/CycleResultsPage';
import NineBoxPage from '@/features/results/NineBoxPage';
import ResultReviewPage from '@/features/results/ResultReviewPage';
import MyResultsPage from '@/features/results/MyResultsPage';
import PlansPage from '@/features/idp/PlansPage';
import PlanDetailPage from '@/features/idp/PlanDetailPage';
import MyHistoryPage from '@/features/history/MyHistoryPage';
import ReportsPage from '@/features/reports/ReportsPage';
import AuditLogsPage from '@/features/audit/AuditLogsPage';

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route
            path="employees"
            element={
              <ProtectedRoute access="employees">
                <EmployeesPage />
              </ProtectedRoute>
            }
          />
          <Route path="employees/:id" element={<EmployeeDetailPage />} />
          <Route
            path="accounts"
            element={
              <ProtectedRoute access="accounts">
                <AccountsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="audit-logs"
            element={
              <ProtectedRoute access="audit">
                <AuditLogsPage />
              </ProtectedRoute>
            }
          />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="mentoring" element={<MentoringHome />} />
          <Route path="mentoring/:id" element={<MentoringDetailPage />} />
          <Route path="goals" element={<GoalsPage />} />
          <Route path="goals/:id" element={<GoalDetailPage />} />
          <Route
            path="cycles"
            element={
              <ProtectedRoute access="people">
                <CyclesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="cycles/:id/setup"
            element={
              <ProtectedRoute access="people">
                <CycleSetupPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="cycles/:id/progress"
            element={
              <ProtectedRoute access="people">
                <CycleProgressPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="cycles/:id/results"
            element={
              <ProtectedRoute access="people">
                <CycleResultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="cycles/:id/nine-box"
            element={
              <ProtectedRoute access="people">
                <NineBoxPage />
              </ProtectedRoute>
            }
          />
          <Route path="tasks" element={<MyTasksPage />} />
          <Route path="tasks/participant/:participantId" element={<TaskFormPage />} />
          <Route path="tasks/:id" element={<TaskFormPage />} />
          <Route
            path="results/:id/review"
            element={
              <ProtectedRoute access="people">
                <ResultReviewPage />
              </ProtectedRoute>
            }
          />
          <Route path="my/results" element={<MyResultsPage />} />
          <Route path="plans" element={<PlansPage />} />
          <Route path="plans/:id" element={<PlanDetailPage />} />
          <Route path="my/history" element={<MyHistoryPage />} />
          <Route
            path="reports"
            element={
              <ProtectedRoute access="people">
                <ReportsPage />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
