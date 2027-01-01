import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

/**
 * Guards child routes. Unauthenticated users go to /login (and return afterwards);
 * authenticated users without the required role are sent home.
 * This is a UX guard only - the API enforces the same rules server-side.
 */
function ProtectedRoute({ roles }) {
  const user = useAuthStore((state) => state.user);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

export default ProtectedRoute;
