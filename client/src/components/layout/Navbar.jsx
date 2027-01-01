import { Link, NavLink } from 'react-router-dom';
import { useAuthStore, selectIsAdmin } from '../../store/authStore';
import { useCartStore, selectCartCount } from '../../store/cartStore';
import { useLogout } from '../../hooks/useLogout';

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-indigo-600 text-white shadow-xs'
      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
  }`;

function Navbar() {
  const user = useAuthStore((state) => state.user);
  const isAdmin = useAuthStore(selectIsAdmin);
  const cartCount = useCartStore(selectCartCount);
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900 shadow-sm">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-indigo-400" />
          <span>
            Shop<span className="text-indigo-400">Sphere</span>
          </span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <NavLink to="/" end className={linkClass}>
            Products
          </NavLink>
          <NavLink to="/cart" className={linkClass}>
            <span className="inline-flex items-center gap-1.5">
              Cart
              {cartCount > 0 && (
                <span className="rounded-full bg-indigo-500 px-2 py-0.5 text-xs font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </span>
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
            <div className="ml-2 flex items-center gap-3 border-l border-slate-700 pl-3">
              <span className="text-sm text-slate-300">
                Hi, <span className="font-medium text-white">{user.name}</span>
              </span>
              {isAdmin && (
                <span className="rounded-full border border-indigo-400/30 bg-indigo-500/20 px-2 py-0.5 text-xs font-medium text-indigo-300">
                  Admin
                </span>
              )}
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-200 transition-colors hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-300"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="ml-2 flex items-center gap-2 border-l border-slate-700 pl-3">
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-500 text-white'
                      : 'border border-indigo-400/40 bg-indigo-600/90 text-white hover:bg-indigo-500'
                  }`
                }
              >
                Register
              </NavLink>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
