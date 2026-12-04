import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LifeHearts } from '@/components/LifeHearts';
import { Input } from '@/components/ui/Input';

export const LessonPage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Lesson: {nodeId}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Subject: {subjectId}</p>
          </div>
          <LifeHearts />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lesson Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="prose dark:prose-invert max-w-none">
              <h2>Introduction</h2>
              <p>This is where the interactive lesson content will be rendered. Content supports MDX with embedded interactive components.</p>
              
              <h2>Key Concepts</h2>
              <ul>
                <li>Concept 1: Explanation with interactive diagrams</li>
                <li>Concept 2: Code snippets with live editing</li>
                <li>Concept 3: Visualizations and animations</li>
              </ul>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
              <h3 className="text-lg font-semibold mb-4">Check Your Understanding</h3>
              <div className="space-y-4">
                <div>
                  <p className="font-medium mb-2">What is the primary purpose of this concept?</p>
                  <Input placeholder="Type your answer here..." />
                </div>
                <Button size="lg" className="w-full">Submit Answer</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-between">
          <Button variant="outline">Previous</Button>
          <Button size="lg" rightIcon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          }>
            Next: Challenge
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LessonPage;
