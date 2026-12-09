import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LifeHearts } from '@/components/LifeHearts';
import { Badge } from '@/components/ui/Badge';

export const ProjectPage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Project: {nodeId}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Subject: {subjectId}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Project</Badge>
            <LifeHearts />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Project Specification</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="prose dark:prose-invert max-w-none">
              <h2>Overview</h2>
              <p>Build a complete project that demonstrates your mastery of the concepts learned.</p>
              
              <h2>Deliverables</h2>
              <ul>
                <li>Source code repository</li>
                <li>Documentation</li>
                <li>Deployed demo (if applicable)</li>
                <li>Architecture diagram</li>
              </ul>

              <h2>Evaluation Criteria</h2>
              <ul>
                <li>Code quality and architecture</li>
                <li>Functionality and completeness</li>
                <li>Documentation clarity</li>
                <li>Innovation and best practices</li>
              </ul>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
              <h3 className="text-lg font-semibold mb-4">Submission</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">GitHub Repository URL</label>
                  <input type="url" className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400" placeholder="https://github.com/username/repo" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Live Demo URL (optional)</label>
                  <input type="url" className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400" placeholder="https://your-demo.vercel.app" />
                </div>
                <Button size="lg" className="w-full">Submit for Review</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProjectPage;
