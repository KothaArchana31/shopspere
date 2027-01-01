import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';

/** JWTs are stateless, so logging out means discarding the token (and this user's cart). */
export function useLogout() {
  const logout = useAuthStore((state) => state.logout);
  const clearCart = useCartStore((state) => state.clearCart);
  const navigate = useNavigate();

  return () => {
    logout();
    clearCart();
    navigate('/login');
  };
}
