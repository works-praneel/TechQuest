import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, useLocation } from 'react-router-dom';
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
  const [activeTab, setActiveTab] = useState(() => {
    const path = location.pathname.replace('/admin', '').replace('/', '') || 'overview';
    return path;
  });

  // Access is enforced by AdminProtectedRoute/useServerAdminAccess against the
  // server. Do not add client-side-only admin checks here.

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    navigate(`/admin/${tab === 'overview' ? '' : tab}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Full system access enabled</p>
        </div>
        <Badge variant="default" className="bg-purple-600 text-white">Super Admin</Badge>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 flex-shrink-0">
          <nav className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-2">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-600/20 dark:text-purple-300'
                      : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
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

interface AdminStats {
  total_users: number;
  active_24h: number;
  modules_completed: number;
  paid_subscriptions: number;
}

function OverviewTab() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.rpc('admin_stats').then(({ data, error: rpcError }) => {
      if (rpcError) setError(rpcError.message);
      else setStats(data as AdminStats);
    });
  }, []);

  if (error) return <p role="alert" className="text-red-600 dark:text-red-400">Could not load statistics: {error}</p>;
  if (!stats) return <p className="text-slate-600 dark:text-slate-400">Loading...</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard label="Total Users" value={stats.total_users} icon={Users} />
      <StatCard label="Active (24h)" value={stats.active_24h} icon={Shield} />
      <StatCard label="Modules Completed" value={stats.modules_completed} icon={BookOpen} />
      <StatCard label="Paid Subscriptions" value={stats.paid_subscriptions} icon={BarChart3} />
    </div>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-600 dark:text-slate-400">{label}</p>
          <p className="text-3xl font-bold mt-1 text-slate-900 dark:text-white">{value.toLocaleString()}</p>
        </div>
        <Icon className="w-6 h-6 text-purple-700 dark:text-purple-400" />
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