import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const ProgressPage: React.FC = () => {
  const [timeRange, setTimeRange] = React.useState<'week' | 'month' | 'year' | 'all'>('month');

  const stats = {
    totalXP: 12500,
    totalTime: '47h 32m',
    nodesCompleted: 60,
    subjectsStarted: 5,
    currentStreak: 7,
    longestStreak: 14,
    avgSessionTime: '32m',
    masteryAchieved: 12,
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Progress Analytics</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">Track your learning journey and growth over time</p>
          </div>
          <div className="flex gap-2">
            {['week', 'month', 'year', 'all'].map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeRange(range as any)}
                className="capitalize"
              >
                {range}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressPage;