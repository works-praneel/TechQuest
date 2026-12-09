import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LifeHearts } from '@/components/LifeHearts';
import { Badge } from '@/components/ui/Badge';

export const ChallengePage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Challenge: {nodeId}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Subject: {subjectId}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="secondary">Coding Challenge</Badge>
            <LifeHearts />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Challenge Description</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="prose dark:prose-invert max-w-none">
              <h2>Task</h2>
              <p>Implement a function that solves the following problem...</p>
              
              <h2>Requirements</h2>
              <ul>
                <li>Requirement 1: Handle edge cases</li>
                <li>Requirement 2: Optimize for time complexity</li>
                <li>Requirement 3: Write clean, documented code</li>
              </ul>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
              <h3 className="text-lg font-semibold mb-4">Code Editor</h3>
              <div className="bg-slate-900 rounded-lg p-4 font-mono text-sm text-green-400 overflow-x-auto">
                <pre>{`// Your solution here
function solve(input) {
  // TODO: Implement
  return result;
}`}
                </pre>
              </div>
              
              <div className="flex gap-3">
                <Button size="lg">Run Tests</Button>
                <Button size="lg" variant="outline">Submit</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ChallengePage;
