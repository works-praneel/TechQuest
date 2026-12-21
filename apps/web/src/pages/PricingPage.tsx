import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@techquest/ui';
import { Badge } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';

export const PricingPage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const subscriptionTier = (user as any)?.subscription_tier || null;
  const [isLoading, setIsLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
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

  const onCheckout = async (
    tier: string,
    interval: 'monthly' | 'yearly'
  ) => {
    if (!user) {
      navigate(`/login?checkout=tier=${tier}&interval=${interval}`);
      return;
    }

    setCheckoutLoading(tier);

    try {
      const { data, error } = await supabase.functions.invoke(
        'create-checkout-session',
        { body: { plan: tier, interval } }
      );

      if (error) {
        throw new Error(error.message || 'Failed to create checkout session');
      }

      if (data?.url) {
        // Track checkout initiation
        recordSuccessfulAuth(user.email || '');
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setCheckoutLoading(null);
      alert(err.message || 'Failed to start checkout. Please try again.');
    }
  };

  useEffect(() => {
    setIsLoading(false);
  }, []);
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
            const currentPlanPrice =
              plan.tier === 'free' ? 0 : plan.priceMonthly / 100;
            const isAlreadyPro =
              subscriptionTier === 'pro' || subscriptionTier === 'team';
            const isAlreadyTeam = subscriptionTier === 'team';
            const isDisabled =
              (plan.tier === 'pro' && isAlreadyPro) ||
              (plan.tier === 'team' && isAlreadyTeam) ||
              !!checkoutLoading;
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
                    onClick={() =>
                      onCheckout(plan.tier as 'pro' | 'team', 'monthly')
                    }
                    className={`w-full ${
                      isSubscribed
                        ? 'bg-slate-600 hover:bg-slate-500 text-white opacity-70 cursor-not-allowed'
                        : isDisabled
                        ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                        : plan.tier === 'free'
                        ? 'bg-blue-600 hover:bg-blue-500 text-white'
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white'
                    }`}
                    disabled={isSubscribed || isDisabled}
                  >
                    {checkoutLoading === plan.tier ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Processing...
                      </>
                    ) : isSubscribed ? (
                      'Current Plan'
                    ) : plan.tier === 'free' ? (
                      'Get Started Free'
                    : (
                      `Start $19/mo Trial`
                    )}
                  </Button>
                  {plan.tier !== 'free' && !isSubscribed && !isDisabled && (
                    <button
                      onClick={() =>
                        onCheckout(plan.tier as 'pro' | 'team', 'yearly')
                      }
                      className="w-full mt-2 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg py-2 transition-colors disabled:opacity-50"
                    >
                      Save 17% yearly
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
