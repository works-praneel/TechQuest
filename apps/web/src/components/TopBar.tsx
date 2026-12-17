import { Menu, Bell, Search, Moon, Sun, LogOut, ChevronDown, Settings, User } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import type { User as UserType } from '@techquest/shared';

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout, theme, toggleTheme } = useAuthStore();

  return (
    <header className="h-16 glass-strong border-b border-slate-700/50 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4">
        <button
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-all active:scale-90"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        {/* Search with expand animation */}
        <div className="relative hidden sm:block">
          <SearchIcon />
          <input
            type="search"
            placeholder="Search subjects, lessons..."
            className="input pl-10 w-72 sm:w-96 bg-slate-800/50 transition-all duration-300"
            aria-label="Search"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
        <NotificationsBell showNotifications={showNotifications} setShowNotifications={setShowNotifications} />
        <UserMenu user={user} showUserMenu={showUserMenu} setShowUserMenu={setShowUserMenu} onLogout={logout} />
      </div>
    </header>
  );
}

const SearchIcon = () => (
  <Search 
    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 transition-all duration-300" 
    aria-hidden="true" 
  />
);

function ThemeToggle({ theme, onToggle }: { theme: string; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
function NotificationsBell({ showNotifications, setShowNotifications }: { showNotifications: boolean; setShowNotifications: (v: boolean) => void }) {
  return (
    <div className="relative">
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors relative"
        aria-label="Notifications"
        aria-expanded={showNotifications}
      >
        <Bell className="w-5 h-5" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
          3
        </span>
      </button>

      {showNotifications && (
        <div className="absolute right-0 mt-2 w-80 glass-strong rounded-xl border border-slate-700/50 shadow-xl animate-slide-up z-50">
          <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            <button className="text-slate-400 hover:text-white" onClick={() => setShowNotifications(false)}>
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {[
              { id: 1, message: 'Daily login bonus: +1 Hint Token!', time: '2h ago', read: false },
              { id: 2, message: 'You mastered "Blockchain 101"!', time: '5h ago', read: false },
              { id: 3, message: 'New subject "Agentic AI" is now available!', time: '1d ago', read: true },
            ].map((notif) => (
              <div
                key={notif.id}
                className={`p-4 border-b border-slate-700/50 transition-colors ${!notif.read ? 'bg-blue-500/5' : ''}`}
              >
                <p className="text-sm text-slate-300">{notif.message}</p>
                <p className="text-xs text-slate-500 mt-1">{notif.time}</p>
              </div>
            ))}
          </div>
          <div className="p-3 text-center">
            <button className="text-sm text-blue-400 hover:text-blue-300">View all notifications</button>
          </div>
        </div>
      )}
    </div>
  );
}

function UserMenu({ user, showUserMenu, setShowUserMenu, onLogout }: { user: UserType | null; showUserMenu: boolean; setShowUserMenu: (v: boolean) => void; onLogout: () => void }) {
  return (
    <div className="relative">
      <button
        onClick={() => setShowUserMenu(!showUserMenu)}
        className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
        aria-label="User menu"
        aria-expanded={showUserMenu}
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium text-sm">
          {user?.username?.charAt(0).toUpperCase() || 'U'}
        </div>
        <span className="hidden md:block text-sm font-medium">{user?.username || 'Guest'}</span>
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </button>

      {showUserMenu && (
        <div className="absolute right-0 mt-2 w-48 glass-strong rounded-xl border border-slate-700/50 shadow-xl animate-slide-up z-50 py-1">
          <div className="px-4 py-3 border-b border-slate-700/50">
            <p className="font-medium truncate">{user?.username}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <NavLink
            to="/profile"
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800/50"
            onClick={() => setShowUserMenu(false)}
          >
            <User className="w-4 h-4" />
            Profile
          </NavLink>
          <NavLink
            to="/settings"
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800/50"
            onClick={() => setShowUserMenu(false)}
          >
            <Settings className="w-4 h-4" />
            Settings
          </NavLink>
          <div className="border-t border-slate-700/50 my-1" />
          <button
            onClick={onLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-slate-800/50 text-left"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}