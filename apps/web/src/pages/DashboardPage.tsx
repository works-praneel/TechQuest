import React from 'react';
import { Card, CardContent } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';
import { useProgress } from '../lib/progress';

export const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { data, error } = useProgress();
  const xp = data?.totalXp ?? 0;
  const level = data?.level ?? 1;
  const streakDays = data?.streakDays ?? 0;
  
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Welcome back, {user?.username || 'Explorer'}!</h1>
          <p className="text-slate-400 mt-2">Level {level} • {xp.toLocaleString()} XP • {streakDays} day streak</p>
          {!data && !error && <p className="text-slate-500 text-sm mt-1">Loading your progress...</p>}
          {error && <p role="alert" className="text-red-400 text-sm mt-1">Could not load progress: {error}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 uppercase font-bold tracking-wider">Experience</p>
                <p className="text-3xl font-bold mt-1 text-blue-400">{xp.toLocaleString()} XP</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 uppercase font-bold tracking-wider">Current Level</p>
                <p className="text-3xl font-bold mt-1 text-purple-400">Level {level}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-slate-900 border-slate-800">
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400 uppercase font-bold tracking-wider">Daily Streak</p>
                <p className="text-3xl font-bold mt-1 text-orange-400">{streakDays} Days 🔥</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;


