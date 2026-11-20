import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

export const AdminProtectedRoute = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/admin-login" replace />;
  }

  if (!user?.isAdmin && !user?.isStaff) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
