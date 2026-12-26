import React, { useState } from 'react';
import { Button } from '@techquest/ui';
import { Badge } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';

export const PricingPage: React.FC = () => {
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
        '14-day free trial',
        'All game modes',
        'Save unlimited sessions',
        'Boss battles',
        'Progress tracking',
      ],
      buttonText: 'Start Free Trial',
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

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4">Pricing</h1>
          <p className="text-xl text-slate-400 mb-6">
            Choose the plan that works for you
          </p>
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 rounded-full px-4 py-2 mb-8">
            <span className="text-sm font-medium">🎁</span>
            <span className="text-sm">14-day free trial - No credit card required</span>
          </div>
        </div>

        {/* Plan Comparison Section */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-slate-400 mb-2">0</div>
              <div className="text-slate-400 text-sm">Free</div>
              <small className="text-xs text-slate-500">Core features</small>
            </div>
            <div className="bg-gradient-to-br from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-blue-400 mb-2">$19</div>
              <div className="text-slate-400 text-sm">Pro</div>
              <small className="text-xs text-slate-500">Most popular</small>
            </div>
            <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 border border-green-500/30 rounded-xl p-4 text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">$29</div>
              <div className="text-slate-400 text-sm">Team</div>
              <small className="text-xs text-slate-500">Best for groups</small>
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm text-slate-400 mb-2">All plans include:</p>
            <ul className="text-xs text-slate-500 space-y-1">
              <li>14-day free trial</li>
              <li>No credit card required</li>
              <li>Cancel anytime</li>
            </ul>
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
                className={`bg-slate-900 border border-slate-800 rounded-xl flex flex-col transition-all hover:border-blue-500/50 ${
                  plan.isPopular ? 'border-blue-500/50 shadow-blue-500/10' : ''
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
                      <h3 className="text-xl font-bold">{plan.name}</h3>
                      <Badge variant="default" className="bg-blue-600 text-white">
                        {plan.badge}
                      </Badge>
                    </div>
                  )}
                  {!plan.isPopular && (
                    <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  )}
                  <div className="mb-2">
                    {plan.tier === 'free' ? (
                      <span className="text-3xl font-bold">
                        {plan.priceMonthlyFormatted === 'NaN USD' ? '$0' : plan.priceMonthlyFormatted}
                      </span>
                    ) : (
                      <>
                        <span className="text-4xl font-bold">
                          {plan.priceMonthlyFormatted !== 'NaN USD' ? plan.priceMonthlyFormatted : `${plan.priceMonthly / 100}`} <span className="text-base font-medium text-slate-400">/mo</span>
                        </span>
                        <span className="text-sm text-slate-500 ml-2">
                          {plan.priceYearlyFormatted !== 'NaN USD' ? plan.priceYearlyFormatted : `${(plan.priceYearly / 100)}`}/yr (save 17%)
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-slate-400 mb-4 text-sm">{plan.features[0]}</p>
                  <ul className="space-y-2 text-sm mb-6">
                    {plan.features.slice(1).map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-4 h-4 text-green-400"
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
                    <div className="p-3 rounded bg-green-500/10 border border-green-500/20">
                      <p className="text-xs text-green-400 text-center">
                        You're on this plan
                      </p>
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex items-center justify-center">
                  <Button
                    className={`w-full ${
                      isSubscribed
                        ? 'bg-slate-600 text-white opacity-70 cursor-not-allowed'
                        : 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    }`}
                    disabled
                  >
                    {isSubscribed ? 'Current Plan' : 'Coming soon'}
                  </Button>
                  {plan.tier !== 'free' && !isSubscribed && (
                    <button
                      disabled
                      className="w-full mt-2 text-sm bg-slate-800 text-slate-400 border border-slate-700 rounded-lg py-2 opacity-50 cursor-not-allowed"
                    >
                      Coming soon
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
              <p className="text-slate-400 text-sm">
                Yes. You can cancel your subscription at any time from your account
                settings. You'll continue to have access until the end of your billing
                period.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h3 className="font-semibold mb-2">
                What happens after my free trial?
              </h3>
              <p className="text-slate-400 text-sm">
                Your trial automatically converts to a paid subscription. You'll be
                notified 3 days before your trial ends.
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
              <h3 className="font-semibold mb-2">Is there a Team plan discount?</h3>
              <p className="text-slate-400 text-sm">
                Team plans support up to 10 members with centralized billing and a team
                progress dashboard. Contact us for enterprise pricing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
