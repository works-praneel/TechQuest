import React from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { LifeHearts } from '@/components/LifeHearts';
import { Badge } from '@/components/ui/Badge';

export const BossBattlePage: React.FC = () => {
  const { subjectId, bossId } = useParams<{ subjectId: string; bossId: string }>();
  
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Boss Battle: {bossId}</h1>
            <p className="text-slate-600 dark:text-slate-400 mt-1">Subject: {subjectId}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">Boss Battle</Badge>
            <LifeHearts />
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Final Challenge</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-center">
            <div className="text-6xl mb-4">👑</div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Boss Battle Arena</h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Face the ultimate test of your knowledge. Complete a series of challenges 
              covering all concepts from this subject to defeat the boss and earn mastery.
            </p>
            
            <div className="grid grid-cols-3 gap-4 my-6">
              <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">3</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Coding Challenges</p>
              </div>
              <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">2</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Design Tasks</p>
              </div>
              <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">1</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Architecture Review</p>
              </div>
            </div>
            
            <Button size="lg" className="w-full md:w-auto min-w-[200px]" rightIcon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            }>
              Enter Arena
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BossBattlePage;
