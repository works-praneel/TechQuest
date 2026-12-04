import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const SkillTreePage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Skill Tree - {subjectId}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Visualize your learning path and track mastery across all nodes</p>
        </div>
        
        <Card>
          <CardContent className="p-12 text-center">
            <svg className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Interactive Skill Tree</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-md mx-auto">
              The skill tree visualization will be rendered here using a canvas-based graph library. 
              Nodes will show your progress, prerequisites, and available paths.
            </p>
            <Button variant="outline" size="lg">View as List Instead</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SkillTreePage;
