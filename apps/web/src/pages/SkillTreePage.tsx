import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Badge } from '@techquest/ui';
import subjectsData from '../data/subjects.json';
import { useProgress } from '../lib/progress';

export const SkillTreePage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const subject = (subjectsData as any[]).find((s: any) => s.id === subjectId) || subjectsData[0];
  const { data, error } = useProgress();
  const completedIds = new Set(data?.subjects.find((s) => s.slug === subject.id)?.completed ?? []);

  return (
    <div className="max-w-7xl mx-auto py-4 text-slate-900 dark:text-white">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            onClick={() => navigate(`/subject/${subjectId}`)}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-2 -ml-3"
          >
            ← Back to Subject
          </Button>
          <h1 className="text-3xl font-bold">Skill Tree: {subject.name}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Unlock nodes sequentially to achieve full mastery</p>
        </div>
      </div>

      {error && <p role="alert" className="text-red-600 dark:text-red-400 mb-4">Could not load progress: {error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subject.nodes.map((node: any, idx: number) => {
          const done = completedIds.has(node.id);
          return (
            <Card key={node.id} className="p-6 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 ${
                    done
                      ? 'bg-green-700 text-white'
                      : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {done ? '✓' : idx + 1}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-white">{node.title}</h3>
                  <Badge variant="outline" className="border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 mt-1">
                    {node.type}
                  </Badge>
                </div>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm flex-grow">{node.description}</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => navigate(`/subject/${subject.id}/lesson/${node.id}`)}
              >
                View Module
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default SkillTreePage;
