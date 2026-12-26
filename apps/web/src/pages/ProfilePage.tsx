import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, Badge } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';
import { useProgress } from '../lib/progress';
import subjectsData from '../data/subjects.json';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const ProfilePage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { data, error } = useProgress();

  const displayName = user?.display_name || user?.username || user?.email?.split('@')[0] || 'User';
  const email = user?.email || '';
  const level = data?.level ?? 1;
  const totalXp = data?.totalXp ?? 0;
  const streakDays = data?.streakDays ?? 0;

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Profile</h1>

      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-3xl text-white font-bold flex-shrink-0">
              {getInitials(displayName)}
            </div>
            <div className="flex-1 text-center md:text-left min-w-0">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white truncate">{displayName}</h2>
              {email && <p className="text-slate-600 dark:text-slate-400 mt-1 truncate">{email}</p>}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  Level {level}
                </Badge>
                <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  {totalXp.toLocaleString()} XP
                </Badge>
                <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                  {streakDays} day streak
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          Could not load progress: {error}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Learning Progress</CardTitle>
          </CardHeader>
          <CardContent>
            {!data && !error && (
              <p className="text-sm text-slate-600 dark:text-slate-400">Loading your progress...</p>
            )}
            {data && data.subjects.length === 0 && (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No progress yet. Pass a quiz to get started.
              </p>
            )}
            {data && data.subjects.length > 0 && (
              <div className="space-y-4">
                {data.subjects.map((item) => {
                  const catalogSubject = (subjectsData as Array<{ id: string; nodes?: unknown[] }>).find(
                    (s) => s.id === item.slug
                  );
                  const totalNodes = catalogSubject?.nodes?.length || item.completed.length || 1;
                  const pct = Math.min(100, Math.round((item.completed.length / totalNodes) * 100));
                  return (
                    <div key={item.slug} className="flex items-center gap-4">
                      <span className="w-40 font-medium text-slate-800 dark:text-slate-200 truncate">
                        {item.name}
                      </span>
                      <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-16 text-right text-sm text-slate-600 dark:text-slate-400">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 dark:text-slate-400">Achievements coming soon.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
