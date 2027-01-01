import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-200 via-indigo-100/60 to-sky-100/70 text-slate-900 antialiased">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-slate-300/70 bg-slate-900 py-4 text-center text-xs text-slate-400">
        ShopSphere &middot; Cash on Delivery Storefront
      </footer>
    </div>
  );
}

export default Layout;
