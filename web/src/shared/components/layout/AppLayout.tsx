import { Outlet, useNavigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Bell, LogOut, User } from 'lucide-react';
import { useAuthStore } from '@features/auth/stores/authStore';
import { authApi } from '@features/auth/api/authApi';

export function AppLayout() {
  const { user, getCurrentWorkspace, logout } = useAuthStore();
  const navigate = useNavigate();
  const workspace = getCurrentWorkspace();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-100 rounded-md flex items-center justify-center text-xs font-bold text-slate-700">
              {workspace?.name.charAt(0).toUpperCase() ?? 'W'}
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">{workspace?.name ?? 'Workspace'}</div>
              <div className="text-xs text-slate-500 capitalize">{workspace?.role ?? '-'}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2 hover:bg-slate-100 rounded-md relative">
              <Bell className="w-5 h-5 text-slate-600" />
            </button>

            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary-700" />
              </div>
              <div className="text-sm font-medium text-slate-900">{user?.name}</div>
              <button onClick={handleLogout} className="p-2 hover:bg-slate-100 rounded-md" title="Logout">
                <LogOut className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
