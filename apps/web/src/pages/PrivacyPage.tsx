import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';

export const PrivacyPage: React.FC = () => (
  <div className="min-h-screen bg-slate-950 text-slate-200 py-12 px-4">
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-6">Privacy Policy</h1>
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="p-8 prose prose-invert">
          <p>Effective Date: December 16, 2026</p>
          <h2>1. Data Collection</h2>
          <p>We collect basic profile data required for authentication and learning progress tracking.</p>
          <h2>2. Data Usage</h2>
          <p>We use your data solely to provide the TechQuest learning experience.</p>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default PrivacyPage;
