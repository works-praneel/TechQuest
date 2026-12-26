import { NavLink, useLocation, type Location } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen,
  BarChart3, Terminal,
  Brain, Shield, Globe, Server, GitBranch,
  Zap, Bot, TestTube, Bug, ClipboardList,
  ChevronLeft, User as UserIcon, Settings, Code
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useProgress, levelPercent } from '../lib/progress';
import type { User } from '@techquest/shared';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Subjects', href: '/subjects', icon: BookOpen },
  { name: 'Progress', href: '/progress', icon: BarChart3 },
];

const subjects = [
  { id: 'blockchain', name: 'Blockchain', icon: Shield, engine: 'simulation' },
  { id: 'iot', name: 'IoT', icon: Globe, engine: 'simulation' },
  { id: 'cybersecurity', name: 'Cyber Security', icon: Shield, engine: 'testlab' },
  { id: 'devops', name: 'DevOps', icon: Server, engine: 'board' },
  { id: 'agile', name: 'Agile', icon: GitBranch, engine: 'board' },
  { id: 'dsa', name: 'DSA', icon: Terminal, engine: 'puzzle' },
  { id: 'oops', name: 'OOP', icon: Code, engine: 'rpg' },
  { id: 'computer-networks', name: 'Computer Networks', icon: Globe, engine: 'simulation' },
  { id: 'system-design', name: 'System Design', icon: Brain, engine: 'rpg' },
  { id: 'programming-languages', name: 'Programming Languages', icon: Terminal, engine: 'rpg' },
  { id: 'gen-ai', name: 'Gen AI', icon: Bot, engine: 'prompt' },
  { id: 'agentic-ai', name: 'Agentic AI', icon: Zap, engine: 'prompt' },
  { id: 'software-testing', name: 'Software Testing', icon: TestTube, engine: 'testlab' },
  { id: 'software-debugging', name: 'Software Debugging', icon: Bug, engine: 'testlab' },
  { id: 'test-case-design', name: 'Test Case Design', icon: ClipboardList, engine: 'testlab' },
];

function getUserDisplayName(user: User | null): string {
  return user?.display_name || user?.username || user?.email?.split('@')[0] || 'Guest';
}

export function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { data } = useProgress();
  const xp = data?.totalXp ?? 0;
  const level = data?.level ?? 1;

  return (
    <aside
      className={`fixed lg:sticky lg:top-0 lg:h-screen inset-y-0 left-0 z-50 w-64 flex-shrink-0 glass-strong border-r border-slate-200 dark:border-slate-700/50 flex flex-col transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
      aria-label="Main navigation"
    >
      <SidebarHeader onClose={onClose} />
      <SidebarUserProfile user={user} xp={xp} level={level} />
      <div className="flex-1 overflow-y-auto flex flex-col">
        <SidebarNavigation navigation={navigation} location={location} onNavigate={onClose} />
        <SidebarSubjects subjects={subjects} location={location} onNavigate={onClose} />
      </div>
      <SidebarBottomLinks location={location} onNavigate={onClose} />
    </aside>
  );
}

function SidebarHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between h-16 px-4 border-b border-slate-200 dark:border-slate-700/50 flex-shrink-0">
      <NavLink to="/dashboard" onClick={onClose} className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-xl gradient-text">TechQuest</span>
      </NavLink>
      <button
        type="button"
        className="lg:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
        onClick={onClose}
        aria-label="Close sidebar"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
    </div>
  );
}

function SidebarUserProfile({ user, xp, level }: { user: User | null; xp: number; level: number }) {
  const percent = levelPercent(xp);
  const displayName = getUserDisplayName(user);
  return (
    <div className="p-4 border-b border-slate-200 dark:border-slate-700/50 flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-medium flex-shrink-0">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{displayName}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="badge badge-primary text-xs">Lv. {level}</span>
            <span className="text-xs text-slate-600 dark:text-slate-400">{xp.toLocaleString()} XP</span>
          </div>
        </div>
      </div>
      <div className="mt-3 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 text-right">{100 - percent}% to Level {level + 1}</p>
    </div>
  );
}

function SidebarNavigation({
  navigation,
  location,
  onNavigate,
}: {
  navigation: { name: string; href: string; icon: React.ElementType }[];
  location: Location;
  onNavigate: () => void;
}) {
  return (
    <nav className="p-4 space-y-1" aria-label="Main navigation">
      {navigation.map((item) => {
        const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
        const Icon = item.icon;
        return (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50 border border-transparent'
            }`}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            <span>{item.name}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

function SidebarSubjects({
  subjects,
  location,
  onNavigate,
}: {
  subjects: { id: string; name: string; icon: React.ElementType; engine: string }[];
  location: Location;
  onNavigate: () => void;
}) {
  return (
    <div className="p-4 border-t border-slate-200 dark:border-slate-700/50 flex-1">
      <h3 className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
        Subjects
      </h3>
      <div className="space-y-1">
        {subjects.map((subject) => {
          const isActive = location.pathname.includes(`/subject/${subject.id}`);
          const Icon = subject.icon;
          return (
            <NavLink
              key={subject.id}
              to={`/subject/${subject.id}`}
              onClick={onNavigate}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                  : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50 border border-transparent'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span className="truncate">{subject.name}</span>
              <span className="badge badge-primary ml-auto text-[10px] px-1.5 flex-shrink-0">{subject.engine}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}

function SidebarBottomLinks({ location, onNavigate }: { location: Location; onNavigate: () => void }) {
  const bottomLinks = [
    { name: 'Profile', href: '/profile', icon: UserIcon },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <div className="p-4 border-t border-slate-200 dark:border-slate-700/50 space-y-1 flex-shrink-0">
      {bottomLinks.map((item) => {
        const isActive = location.pathname === item.href;
        const Icon = item.icon;
        return (
          <NavLink
            key={item.name}
            to={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
                : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50 border border-transparent'
            }`}
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.name}</span>
          </NavLink>
        );
      })}
    </div>
  );
}
