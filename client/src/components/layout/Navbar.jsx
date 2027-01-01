import { Link, NavLink } from 'react-router-dom';
import { useAuthStore, selectIsAdmin } from '../../store/authStore';
import { useCartStore, selectCartCount } from '../../store/cartStore';
import { useLogout } from '../../hooks/useLogout';

const linkClass = ({ isActive }) =>
  `text-sm font-medium ${isActive ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'}`;

function Navbar() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = useAuthStore(selectIsAdmin);
  const cartCount = useCartStore(selectCartCount);
  const logout = useLogout();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-xl font-bold text-slate-900">
          ShopSphere
        </Link>

        <nav className="flex flex-wrap items-center gap-5">
          <NavLink to="/" end className={linkClass}>
            Products
          </NavLink>
          <NavLink to="/cart" className={linkClass}>
            Cart{cartCount > 0 && ` (${cartCount})`}
          </NavLink>

          {user && (
            <NavLink to="/orders" className={linkClass}>
              My Orders
            </NavLink>
          )}
          {isAdmin && (
            <>
              <NavLink to="/admin/products" className={linkClass}>
                Manage Products
              </NavLink>
              <NavLink to="/admin/orders" className={linkClass}>
                Manage Orders
              </NavLink>
            </>
          )}

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-slate-500">Hi, {user.name}</span>
              <button
                type="button"
                onClick={logout}
                className="text-sm font-medium text-red-600 hover:text-red-500"
              >
                Logout
              </button>
            </div>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <NavLink to="/register" className={linkClass}>
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
