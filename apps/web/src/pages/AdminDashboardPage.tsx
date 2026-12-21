import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Badge, Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { Users, BookOpen, Settings, Shield, BarChart3 } from 'lucide-react';

const tabs = [
  { id: 'overview', label: 'Overview', icon: Shield },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'content', label: 'Content', icon: BookOpen },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { checkAdminAccess } = useAuthStore();
  const [activeTab, setActiveTab] = useState(() => {
    const path = location.pathname.replace('/admin', '').replace('/', '') || 'overview';
    return path;
  });

  useEffect(() => {
    if (!checkAdminAccess()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    // Redirect to overview tab after successful login
    const from = (location.state as any)?.from?.pathname;
    if (from) {
      navigate(from, { replace: true });
    }
  }, [checkAdminAccess, navigate, location]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    navigate(`/admin/${tab === 'overview' ? '' : tab}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-slate-400 mt-1">Full system access enabled</p>
        </div>
        <Badge variant="default" className="bg-purple-600 text-white">Super Admin</Badge>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 flex-shrink-0">
          <nav className="bg-slate-900/50 border border-slate-800 rounded-xl p-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-purple-600/20 text-purple-300'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'content' && <ContentTab />}
          {activeTab === 'analytics' && <AnalyticsTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </main>
      </div>
    </div>
  );
};

function OverviewTab() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Total Users" value="12,847" change="+12.5%" icon={Users} color="blue" />
      <StatCard label="Active Today" value="8,234" change="+8.2%" icon={Shield} color="green" />
      <StatCard label="Revenue (Month)" value="$24,560" change="+15.3%" icon={BarChart3} color="yellow" />
      <StatCard label="Trial Conversion" value="67.4%" change="+2.1%" icon={Users} color="purple" />
    </div>
  );
}

function StatCard({ label, value, change, icon: Icon, color }: { label: string; value: string; change: string; icon: React.ComponentType<{ className?: string }>; color: string }) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-500/20 text-blue-400',
    green: 'bg-green-500/20 text-green-400',
    yellow: 'bg-yellow-500/20 text-yellow-400',
    purple: 'bg-purple-500/20 text-purple-400',
  };
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">{label}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            <p className="text-sm text-green-400 mt-1">{change}</p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color] || 'bg-blue-500/20'}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function UsersTab() {
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Users className="w-5 h-5" />User Management</CardTitle></CardHeader>
      <CardContent><p className="text-slate-400">User list will appear here</p></CardContent>
    </Card>
  );
}

function ContentTab() {
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5" />Content Management</CardTitle></CardHeader>
      <CardContent><p className="text-slate-400">Subject list will appear here</p></CardContent>
    </Card>
  );
}

function AnalyticsTab() {
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><BarChart3 className="w-5 h-5" />Analytics</CardTitle></CardHeader>
      <CardContent><p className="text-slate-400">Analytics charts will appear here</p></CardContent>
    </Card>
  );
}

function SettingsTab() {
  return (
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5" />System Settings</CardTitle></CardHeader>
      <CardContent><p className="text-slate-400">Settings will appear here</p></CardContent>
    </Card>
  );
}

export default AdminDashboardPage;