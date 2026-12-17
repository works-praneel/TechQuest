import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export const PricingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Pricing</h1>
          <p className="text-xl text-slate-400 mb-6">Choose the plan that works for you</p>
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 rounded-full px-4 py-2 mb-8">
            <span className="text-sm font-medium">🎁</span>
            <span className="text-sm">14-day free trial - No credit card required</span>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Plan */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col">
            <div className="p-6 flex-1">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <p className="text-slate-400 mb-4">Get started with the basics</p>
              <ul className="space-y-2 text-sm mb-6">
                <li className="flex items-center gap-2"><CheckIcon />Access to core subjects</li>
                <li className="flex items-center gap-2"><CheckIcon />Basic interactive lessons</li>
                <li className="flex items-center gap-2"><XIcon />Advanced features</li>
              </ul>
            </div>
            <div className="p-6 flex-1 flex items-center justify-center">
              <Link to="/register">
                <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white">Get Started Free</Button>
              </Link>
            </div>
          </div>

          {/* Pro Plan */}
          <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl flex flex-col">
            <div className="p-6 flex-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Pro</h3>
                <Badge variant="default" className="bg-blue-600 text-white">Popular</Badge>
              </div>
              <div className="mb-2">
                <span className="text-4xl font-bold">$19<span className="text-base font-medium text-slate-400">/mo</span></span>
              </div>
              <p className="text-slate-400 mb-4">Unlock everything</p>
              <ul className="space-y-2 text-sm mb-6">
                <li className="flex items-center gap-2"><CheckIcon />All 15+ subjects</li>
                <li className="flex items-center gap-2"><CheckIcon />14-day free trial</li>
                <li className="flex items-center gap-2"><CheckIcon />All game modes</li>
                <li className="flex items-center gap-2"><CheckIcon />Save unlimited sessions</li>
              </ul>
            </div>
            <div className="p-6 flex-1 flex items-center justify-center">
              <Link to="/register">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white">Start Free Trial</Button>
              </Link>
            </div>
          </div>

          {/* Team Plan */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col">
            <div className="p-6 flex-1">
              <h3 className="text-xl font-bold mb-2">Team</h3>
              <p className="text-slate-400 mb-4">For individuals</p>
              <div className="mb-4">
                <span className="text-4xl font-bold">$29<span className="text-base font-medium text-slate-400">/mo</span></span>
              </div>
              <ul className="space-y-2 text-sm mb-6">
                <li className="flex items-center gap-2"><CheckIcon />All Pro features</li>
                <li className="flex items-center gap-2"><CheckIcon />Team progress dashboard</li>
                <li className="flex items-center gap-2"><CheckIcon />Up to 10 team members</li>
              </ul>
            </div>
            <div className="p-6 flex-1 flex items-center justify-center">
              <Link to="/register">
                <Button variant="outline" className="w-full border-slate-600 text-slate-200 hover:bg-slate-800">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l7 7L20 6" />
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);