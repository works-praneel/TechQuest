// @ts-nocheck
/// <reference types="deno.ns" />

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import Stripe from 'https://esm.sh/stripe@12.0.0';

// Stripe secret key from environment variables
// @ts-ignore
const STRIPE_SECRET_KEY = Deno.env.get('STRIPE_SECRET_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
// @ts-ignore
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
// @ts-ignore

// Plan price IDs from environment variables
// @ts-ignore
const STRIPE_PRICE_ID_PRO_MONTHLY = Deno.env.get('STRIPE_PRICE_ID_PRO_MONTHLY')!;
// @ts-ignore
const STRIPE_PRICE_ID_PRO_YEARLY = Deno.env.get('STRIPE_PRICE_ID_PRO_YEARLY')!;
// @ts-ignore
const STRIPE_PRICE_ID_TEAM_MONTHLY = Deno.env.get('STRIPE_PRICE_ID_TEAM_MONTHLY')!;
// @ts-ignore
const STRIPE_PRICE_ID_TEAM_YEARLY = Deno.env.get('STRIPE_PRICE_ID_TEAM_YEARLY')!;

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Create a Supabase client with the user's JWT
    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      global: { headers: { Authorization: req.headers.get('Authorization')! } },
    });

    // Get the authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabaseClient.auth.getUser();

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    const { plan, interval } = await req.json();

    if (!plan || !interval) {
      return new Response(
        JSON.stringify({ error: 'Missing plan or interval' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Map plan/interval to Stripe price ID
    const priceIdMap: Record<string, Record<string, string>> = {
      pro: {
        monthly: STRIPE_PRICE_ID_PRO_MONTHLY,
        yearly: STRIPE_PRICE_ID_PRO_YEARLY,
      },
      team: {
        monthly: STRIPE_PRICE_ID_TEAM_MONTHLY,
        yearly: STRIPE_PRICE_ID_TEAM_YEARLY,
      },
    };

    const priceId = priceIdMap[plan]?.[interval];
    if (!priceId) {
      return new Response(
        JSON.stringify({ error: 'Invalid plan or interval' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user already has a Stripe customer ID in their profile
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('stripe_customer_id, email')
      .eq('id', user.id)
      .single();

    let customerId = profile?.stripe_customer_id;

    // Create Stripe customer if none exists
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email || profile?.email,
        metadata: {
          supabase_user_id: user.id,
        },
      });
      customerId = customer.id;

      // Update profile with Stripe customer ID
      await supabaseClient
        .from('profiles')
        .update({ stripe_customer_id: customerId })
        .eq('id', user.id);
    }

    // Create Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_update: {
        address: 'auto',
        name: 'auto',
      },
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      // @ts-ignore
success_url: `${Deno.env.get('SITE_URL')}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      // @ts-ignore
cancel_url: `${Deno.env.get('SITE_URL')}/pricing?canceled=true`,
      metadata: {
        supabase_user_id: user.id,
        plan,
        interval,
      },
      subscription_data: {
        metadata: {
          supabase_user_id: user.id,
        },
      },
    });

    return new Response(
      JSON.stringify({ url: session.url }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
