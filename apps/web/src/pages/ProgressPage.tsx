import React from 'react';
import { useProgress } from '../lib/progress';

export const ProgressPage: React.FC = () => {
  const { data, error } = useProgress();

  return (
    <div className="max-w-7xl mx-auto py-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Progress Analytics</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Track your learning journey and growth over time</p>
        </div>
      </div>

      {error && <p role="alert" className="text-red-600 dark:text-red-400">Could not load progress: {error}</p>}
      {!data && !error && <p className="text-slate-600 dark:text-slate-400">Loading...</p>}
      {data && data.subjects.length === 0 && (
        <p className="text-slate-600 dark:text-slate-400">No progress yet. Pass a quiz to get started.</p>
      )}
      {data && data.subjects.length > 0 && (
        <>
          <p className="text-slate-700 dark:text-slate-300 mb-4">
            Level {data.level} • {data.totalXp.toLocaleString()} XP • {data.completedCount} modules completed
          </p>
          <ul className="space-y-3">
            {data.subjects.map((s) => (
              <li
                key={s.slug}
                className="flex justify-between rounded-lg bg-card border border-border p-4 text-card-foreground"
              >
                <span className="font-medium">{s.name}</span>
                <span className="text-slate-600 dark:text-slate-400">
                  {s.completed.length} completed • {s.totalXp} XP
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default ProgressPage;
