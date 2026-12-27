import { Menu, Bell, Search, LogOut, ChevronDown, Settings, User } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ThemeToggle } from './ThemeToggle';
import type { User as UserType } from '@techquest/shared';

function getDisplayName(user: UserType | null): string {
  return user?.display_name || user?.username || user?.email?.split('@')[0] || 'Guest';
}

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuthStore();

  return (
    <header className="sticky top-0 z-30 h-16 glass-strong border-b border-slate-200 dark:border-slate-700/50 flex items-center justify-between px-4 lg:px-6">
      <div className="flex items-center gap-4 min-w-0">
        <button
          type="button"
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-all active:scale-90"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Search */}
        <div className="relative hidden sm:block">
          <SearchIcon />
          <input
            type="search"
            placeholder="Search subjects, lessons..."
            className="input pl-10 w-64 md:w-80 lg:w-96 transition-all duration-300"
            aria-label="Search"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <ThemeToggle />
        <NotificationsBell showNotifications={showNotifications} setShowNotifications={setShowNotifications} />
        <UserMenu user={user} showUserMenu={showUserMenu} setShowUserMenu={setShowUserMenu} onLogout={logout} />
      </div>
    </header>
  );
}

const SearchIcon = () => (
  <Search
    className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 dark:text-slate-400 transition-all duration-300"
    aria-hidden="true"
  />
);

function NotificationsBell({
  showNotifications,
  setShowNotifications,
}: {
  showNotifications: boolean;
  setShowNotifications: (v: boolean) => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowNotifications(!showNotifications)}
        className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800 transition-colors relative"
        aria-label="Notifications"
        aria-expanded={showNotifications}
      >
        <Bell className="w-5 h-5" />
      </button>

      {showNotifications && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl animate-slide-up z-50">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-white">Notifications</h3>
            <button
              type="button"
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              onClick={() => setShowNotifications(false)}
              aria-label="Close notifications"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">No notifications yet.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function UserMenu({
  user,
  showUserMenu,
  setShowUserMenu,
  onLogout,
}: {
  user: UserType | null;
  showUserMenu: boolean;
  setShowUserMenu: (v: boolean) => void;
  onLogout: () => void;
}) {
  const displayName = getDisplayName(user);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setShowUserMenu(!showUserMenu)}
        className="flex items-center gap-2 p-1.5 rounded-lg text-slate-900 dark:text-white hover:bg-slate-200/80 dark:hover:bg-slate-800 transition-colors"
        aria-label="User menu"
        aria-expanded={showUserMenu}
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium text-sm flex-shrink-0">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <span className="hidden md:block text-sm font-medium max-w-[140px] truncate">{displayName}</span>
        <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
      </button>

      {showUserMenu && (
        <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl animate-slide-up z-50 py-1">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
            <p className="font-medium text-slate-900 dark:text-white truncate">{displayName}</p>
            {user?.email && <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{user.email}</p>}
          </div>
          <NavLink
            to="/profile"
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70"
            onClick={() => setShowUserMenu(false)}
          >
            <User className="w-4 h-4" />
            Profile
          </NavLink>
          <NavLink
            to="/settings"
            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70"
            onClick={() => setShowUserMenu(false)}
          >
            <Settings className="w-4 h-4" />
            Settings
          </NavLink>
          <div className="border-t border-slate-200 dark:border-slate-700 my-1" />
          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-slate-800/70 text-left"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
