import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

/** Keeps logged-in users away from the login/register pages. */
function GuestRoute() {
  const user = useAuthStore((state) => state.user);
  return user ? <Navigate to="/" replace /> : <Outlet />;
}

export default GuestRoute;
