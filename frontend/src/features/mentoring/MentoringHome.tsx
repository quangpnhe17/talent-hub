import { useAuth } from '@/app/AuthContext';
import { workspaceAccess } from '@/app/workspaceAccess';
import MentoringPage from './MentoringPage';
import MyMentoringPage from './MyMentoringPage';

/** HRBP / BU Head quản lý Mentor; nhân sự khác chỉ thấy phạm vi hướng dẫn của chính mình. */
export default function MentoringHome() {
  const { user } = useAuth();
  if (!user) return null;
  return workspaceAccess.people(user.capabilities) ? <MentoringPage /> : <MyMentoringPage />;
}
