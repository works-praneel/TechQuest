import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';

export const TermsPage: React.FC = () => (
  <div className="min-h-screen bg-slate-950 text-slate-200 py-12 px-4">
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">Terms of Service</h1>
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-8 prose prose-invert">
          <p>Effective Date: December 16, 2026</p>
          <p>Welcome to TechQuest! By using our platform, you agree to these terms.</p>
          <h2>1. Use of Service</h2>
          <p>You agree to use TechQuest for educational purposes only.</p>
          <h2>2. Accounts</h2>
          <p>You are responsible for your account security.</p>
          <h2>3. Intellectual Property</h2>
          <p>All curriculum content is property of TechQuest.</p>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default TermsPage;
