import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@techquest/ui';
import { Badge } from '@techquest/ui';
import { Card, CardContent } from '@techquest/ui';
import { useProgress } from '../lib/progress';
import subjectsData from '../data/subjects.json';

export const SubjectPage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const subject = (subjectsData as any[]).find((s: any) => s.id === subjectId) || subjectsData[0];
  const { data, error } = useProgress();
  const current = data?.subjects.find((s) => s.slug === subject.id);
  const completedIds = new Set(current?.completed ?? []);
  const done = subject.nodes.filter((n: any) => completedIds.has(n.id));
  const progress = {
    completed: done.length,
    total: subject.nodes.length,
    xpEarned: done.reduce((sum: number, n: any) => sum + (n.xp_reward || 0), 0),
    totalXp: data?.totalXp ?? 0,
  };

  const bossNodes = subject.nodes.filter((n: any) => n.type === 'boss');
  const regularNodes = subject.nodes.filter((n: any) => n.type !== 'boss');

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      <div className="bg-gradient-to-r from-blue-900/40 via-purple-900/40 to-slate-900 border-b border-slate-800 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-4xl">{subject.icon}</span>
              <h1 className="text-3xl font-bold">{subject.name}</h1>
            </div>
            <p className="text-slate-300 max-w-2xl">{subject.description}</p>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <Badge variant="secondary">{subject.difficulty}</Badge>
              <Badge variant="outline">{subject.estimated_hours} Hours</Badge>
              <Badge variant="default" className="bg-green-600">{subject.nodes.length} Modules</Badge>
            </div>
          </div>
          <Link to={`/subject/${subject.id}/skill-tree`}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white gap-2">
              🌿 View Skill Tree
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <p role="alert" className="max-w-7xl mx-auto px-6 py-2 text-red-400">Could not load progress: {error}</p>
      )}

      {/* Progress Overview */}
      <div className="max-w-7xl mx-auto px-6 mb-8">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Subject Progress</h3>
              <p className="text-sm text-slate-400">
                {progress.completed} of {progress.total} modules completed
              </p>
            </div>
            <span className="text-2xl font-bold text-blue-400">
              {Math.round((progress.completed / progress.total) * 100)}%
            </span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-3 mb-4 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
              style={{ width: `${(progress.completed / progress.total) * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-sm text-slate-400 mb-6">
            <span>XP Earned: {progress.xpEarned}</span>
            <span>Total XP: {progress.totalXp}</span>
          </div>
        </div>
      </div>

      {/* Boss Battles Section */}
      {bossNodes.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-red-400">👑 Boss Battles</h2>
            <span className="text-xs font-medium text-red-400 bg-red-400/10 px-3 py-1 rounded-full border border-red-400/20">
              Ultimate Challenges
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bossNodes.map((node: any) => (
              <Card key={node.id} className="bg-red-900/20 border border-red-500/30 rounded-xl flex flex-col justify-between group hover:border-red-400/50 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs uppercase font-mono tracking-wider text-red-400">boss</span>
                    <span className="text-xs text-slate-400">+{node.xp_reward} XP</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-1 text-white">{node.title}</h3>
                  <p className="text-sm text-slate-400 line-clamp-2 mb-4">{node.description}</p>
                  <Link to={`/subject/${subject.id}/boss/${node.id}`}>
                    <Button size="sm" className="w-full bg-red-600 hover:bg-red-500 text-white">
                      Enter Arena →
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Curriculum Modules */}
      <h2 className="text-2xl font-bold mb-6">Curriculum Modules</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {regularNodes.map((node: any) => {
          const isCompleted = completedIds.has(node.id);

          return (
            <Card key={node.id} className={`bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between ${isCompleted ? 'border-green-500/30 bg-green-500/5' : ''}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs uppercase font-mono tracking-wider text-blue-400">{node.type}</span>
                  <span className="text-xs text-slate-400">+{node.xp_reward} XP</span>
                </div>
                <h3 className={`font-semibold text-lg mb-1 text-white ${isCompleted ? 'text-green-400' : ''}`}>{node.title}</h3>
                <p className="text-sm text-slate-400 line-clamp-2 mb-4">{node.description}</p>
                {isCompleted && <span className="text-xs text-green-400 mb-2">✓ Completed</span>}
                <Link to={`/subject/${subject.id}/lesson/${node.id}`}>
                  <Button size="sm" className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200">
                    {isCompleted ? 'Review Module →' : 'Start Module →'}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default SubjectPage;
