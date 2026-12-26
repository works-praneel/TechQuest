import React from 'react';
import { Card, CardContent } from '@techquest/ui';
import { ThemeToggle } from '../components/ThemeToggle';

export const PrivacyPage: React.FC = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 py-12 px-4 relative">
    <div className="absolute top-4 right-4">
      <ThemeToggle />
    </div>
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Privacy Policy</h1>
      <Card>
        <CardContent className="p-8 space-y-4 prose dark:prose-invert">
          <p>Effective Date: December 16, 2026</p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white pt-2">1. Data Collection</h2>
          <p>We collect basic profile data required for authentication and learning progress tracking.</p>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white pt-2">2. Data Usage</h2>
          <p>We use your data solely to provide the TechQuest learning experience.</p>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default PrivacyPage;
