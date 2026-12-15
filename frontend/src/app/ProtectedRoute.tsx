import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from '@/app/AuthContext';
import ForbiddenPage from '@/shared/components/ForbiddenPage';
import { workspaceAccess, type WorkspaceAccess } from './workspaceAccess';

interface ProtectedRouteProps {
  children: React.ReactNode;
  access?: WorkspaceAccess;
}

export default function ProtectedRoute({
  children,
  access,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname + location.search + location.hash }} replace />;
  }

  if (user.mustChangePassword && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  if (access && !workspaceAccess[access](user.capabilities)) {
    return <ForbiddenPage />;
  }

  return <>{children}</>;
}
