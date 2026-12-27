import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@techquest/ui';
import { Badge } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';
import { ThemeToggle } from '../components/ThemeToggle';

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const subscriptionTier = (user as any)?.subscription_tier || null;
  const locale = navigator.language || 'en-US';

  const [plans] = useState<Array<{
    name: string;
    tier: 'free' | 'pro' | 'team';
    priceMonthly: number;
    priceYearly: number;
    badge?: string;
    features: string[];
    buttonText: string;
    buttonVariant: 'default' | 'primary' | 'success';
    stripePriceId?: string;
    isPopular?: boolean;
    priceMonthlyFormatted?: string;
    priceYearlyFormatted?: string;
  }>>([
    {
      name: 'Free',
      tier: 'free',
      priceMonthly: 0,
      priceYearly: 0,
      features: [
        'Access to core subjects',
        'Basic interactive lessons',
        'Limited save sessions',
      ],
      buttonText: 'Get Started Free',
      buttonVariant: 'primary',
      priceMonthlyFormatted: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(0),
      priceYearlyFormatted: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(0),
    },
    {
      name: 'Pro',
      tier: 'pro',
      priceMonthly: 1900,
      priceYearly: 19000,
      badge: 'Popular',
      features: [
        'All 15+ subjects',
        'All game modes',
        'Save unlimited sessions',
        'Boss battles',
        'Progress tracking',
      ],
      buttonText: 'Coming soon',
      buttonVariant: 'success',
      isPopular: true,
      priceMonthlyFormatted: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(19),
      priceYearlyFormatted: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(190),
    },
    {
      name: 'Team',
      tier: 'team',
      priceMonthly: 2900,
      priceYearly: 29000,
      features: [
        'All Pro features',
        'Team progress dashboard',
        'Up to 10 team members',
        'Priority support',
        'Admin controls',
      ],
      buttonText: 'Get Started',
      buttonVariant: 'default',
      priceMonthlyFormatted: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(29),
      priceYearlyFormatted: new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(290),
    },
  ]);

  const onFreePlan = () => {
    if (!user) {
      navigate('/login?checkout=tier=free&interval=monthly');
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white pb-16 relative">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4 text-slate-900 dark:text-white">Pricing</h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-6">
            Choose the plan that works for you
          </p>
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-900 border border-blue-200 dark:bg-blue-500/20 dark:text-blue-200 dark:border-blue-500/30 rounded-full px-4 py-2 mb-8">
            <span className="text-sm font-medium">Paid plans are coming soon</span>
          </div>
        </div>

        {/* Plan Comparison Section */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-slate-800 dark:text-slate-300 mb-2">0</div>
              <div className="text-slate-600 dark:text-slate-400 text-sm">Free</div>
              <small className="text-xs text-slate-500">Core features</small>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-600/20 dark:to-purple-600/20 border border-blue-200 dark:border-blue-500/30 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-blue-700 dark:text-blue-400 mb-2">$19</div>
              <div className="text-slate-700 dark:text-slate-400 text-sm">Pro</div>
              <small className="text-xs text-slate-600 dark:text-slate-500">Most popular</small>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-600/20 dark:to-emerald-600/20 border border-green-200 dark:border-green-500/30 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-green-700 dark:text-green-400 mb-2">$29</div>
              <div className="text-slate-700 dark:text-slate-400 text-sm">Team</div>
              <small className="text-xs text-slate-600 dark:text-slate-500">Best for groups</small>
            </div>
          </div>
        </div>

        {user && subscriptionTier && subscriptionTier !== 'free' && (
          <div className="mb-8 flex items-center justify-center">
            <Badge variant="default" className="bg-blue-600 text-white px-4 py-2">
              Currently on {subscriptionTier.charAt(0).toUpperCase() + subscriptionTier.slice(1)} plan
            </Badge>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const isSubscribed = subscriptionTier === plan.tier;
            return (
              <div
                key={plan.tier}
                className={`relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col transition-all hover:border-blue-500/50 shadow-sm ${
                  plan.isPopular ? 'border-blue-500/60 shadow-blue-500/10' : ''
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                    {plan.badge}
                  </div>
                )}
                <div className="p-6 flex-1">
                  {plan.isPopular && (
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h3>
                      <Badge variant="default" className="bg-blue-600 text-white">
                        {plan.badge}
                      </Badge>
                    </div>
                  )}
                  {!plan.isPopular && (
                    <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">{plan.name}</h3>
                  )}
                  <div className="mb-2">
                    {plan.tier === 'free' ? (
                      <span className="text-3xl font-bold text-slate-900 dark:text-white">
                        {plan.priceMonthlyFormatted === 'NaN USD' ? '$0' : plan.priceMonthlyFormatted}
                      </span>
                    ) : (
                      <>
                        <span className="text-4xl font-bold text-slate-900 dark:text-white">
                          {plan.priceMonthlyFormatted !== 'NaN USD' ? plan.priceMonthlyFormatted : `${plan.priceMonthly / 100}`} <span className="text-base font-medium text-slate-600 dark:text-slate-400">/mo</span>
                        </span>
                        <span className="text-sm text-slate-600 dark:text-slate-400 ml-2">
                          {plan.priceYearlyFormatted !== 'NaN USD' ? plan.priceYearlyFormatted : `${(plan.priceYearly / 100)}`}/yr (save 17%)
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mb-4 text-sm">{plan.features[0]}</p>
                  <ul className="space-y-2 text-sm mb-6 text-slate-700 dark:text-slate-200">
                    {plan.features.slice(1).map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l7 7L20 6" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  {isSubscribed && (
                    <div className="p-3 rounded bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20">
                      <p className="text-xs text-green-800 dark:text-green-400 text-center">
                        You're on this plan
                      </p>
                    </div>
                  )}
                </div>
                <div className="p-6 pt-0 flex flex-col items-center justify-center">
                  {plan.tier === 'free' ? (
                    <Button
                      onClick={onFreePlan}
                      className={`w-full ${
                        isSubscribed
                          ? 'bg-slate-600 text-white opacity-70 cursor-not-allowed'
                          : 'bg-blue-600 hover:bg-blue-700 text-white'
                      }`}
                      disabled={isSubscribed}
                    >
                      {isSubscribed ? 'Current Plan' : 'Get Started Free'}
                    </Button>
                  ) : (
                    <>
                      <Button
                        className={`w-full ${
                          isSubscribed
                            ? 'bg-slate-600 text-white opacity-70 cursor-not-allowed'
                            : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300 cursor-not-allowed'
                        }`}
                        disabled
                      >
                        {isSubscribed ? 'Current Plan' : 'Coming soon'}
                      </Button>
                      {!isSubscribed && (
                        <button
                          disabled
                          className="w-full mt-2 text-sm bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 rounded-lg py-2 opacity-60 cursor-not-allowed"
                        >
                          Coming soon
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8 text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
              <h3 className="font-semibold mb-2 text-slate-900 dark:text-white">When will paid plans be available?</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Paid plans are coming soon. Billing and subscription management are not available yet.
              </p>
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
              <h3 className="font-semibold mb-2 text-slate-900 dark:text-white">Is there a Team plan?</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Team plans (up to 10 members with a team progress dashboard) are coming soon.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
