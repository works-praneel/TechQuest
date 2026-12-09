import React from 'react';
import { useParams } from 'react-router-dom';
import { LifeHearts } from '@/components/LifeHearts';
import { Badge } from '@/components/ui/Badge';

export const QuizPage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Quiz: {nodeId}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Subject: {subjectId}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">Quiz</Badge>
            <LifeHearts />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizPage;