import { Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function Layout() {
  const location = useLocation();
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isSidebarOpen = useAuthStore(state => state.isSidebarOpen);
  const toggleSidebar = useAuthStore(state => state.toggleSidebar);

  // Don't show layout on auth pages
  const isAuthPage = location.pathname.startsWith('/login') || location.pathname.startsWith('/register');
  
  if (isAuthPage || !isAuthenticated) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex bg-slate-950">
      <Sidebar isOpen={isSidebarOpen} onClose={toggleSidebar} />
      
      <div className="flex-1 flex flex-col min-w-0 ml-64 transition-all duration-300 lg:ml-64">
        <TopBar onMenuClick={toggleSidebar} />
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
      
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden animate-fade-in"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
