import React from 'react';
import { Card, CardContent } from '@techquest/ui';
import { ThemeToggle } from '../components/ThemeToggle';

export const TermsPage: React.FC = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 py-12 px-4 relative">
    <div className="absolute top-4 right-4">
      <ThemeToggle />
    </div>
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Terms of Service</h1>
      <Card>
        <CardContent className="p-8 space-y-4 prose dark:prose-invert">
          <p>Effective Date: December 16, 2026</p>
          <p>Welcome to TechQuest! By using our platform, you agree to these terms.</p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white pt-2">1. Use of Service</h2>
          <p>You agree to use TechQuest for educational purposes only.</p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white pt-2">2. Accounts</h2>
          <p>You are responsible for your account security.</p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white pt-2">3. Intellectual Property</h2>
          <p>All curriculum content is property of TechQuest.</p>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default TermsPage;
