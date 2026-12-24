import React from 'react';
import { useProgress } from '../lib/progress';

export const ProgressPage: React.FC = () => {
  const { data, error } = useProgress();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Progress Analytics</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">Track your learning journey and growth over time</p>
          </div>
        </div>

        {error && <p role="alert" className="text-red-500">Could not load progress: {error}</p>}
        {!data && !error && <p className="text-slate-500">Loading...</p>}
        {data && data.subjects.length === 0 && (
          <p className="text-slate-500">No progress yet. Pass a quiz to get started.</p>
        )}
        {data && data.subjects.length > 0 && (
          <>
            <p className="text-slate-700 dark:text-slate-300 mb-4">
              Level {data.level} • {data.totalXp.toLocaleString()} XP • {data.completedCount} modules completed
            </p>
            <ul className="space-y-3">
              {data.subjects.map((s) => (
                <li key={s.slug} className="flex justify-between rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-slate-900 dark:text-white">
                  <span>{s.name}</span>
                  <span>{s.completed.length} completed • {s.totalXp} XP</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
};

export default ProgressPage;