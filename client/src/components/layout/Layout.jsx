import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-100 via-slate-50 to-slate-100 text-slate-900 antialiased">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200/80 bg-white/80 py-4 text-center text-xs text-slate-500">
        ShopSphere &middot; Cash on Delivery Storefront
      </footer>
    </div>
  );
}

export default Layout;
