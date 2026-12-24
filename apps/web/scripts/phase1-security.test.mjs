// Phase 1 security tests. LOCAL/TEST SUPABASE ONLY.
// Run:
//   $env:SUPABASE_URL="http://127.0.0.1:54321"
//   $env:SUPABASE_ANON_KEY="<anon key>"
//   $env:SUPABASE_SERVICE_ROLE_KEY="<service role key>"   # env only, never commit
//   $env:ALLOW_REMOTE_TEST_SUITE="true"                    # dedicated test project only
//   cd apps/web; node scripts/phase1-security.test.mjs
// Creates its own fixtures/users, asserts, then deletes everything.
// Refuses non-local URLs unless ALLOW_REMOTE_TEST_SUITE=true.

import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';

const URL = process.env.SUPABASE_URL;
const ANON_KEY = process.env.SUPABASE_ANON_KEY;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

function fatal(message) {
  console.error(`ERROR: ${message}`);
  process.exit(2);
}

if (!URL || !ANON_KEY || !SERVICE_KEY) {
  fatal('Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY (service key stays in env only).');
}

const parsedUrl = new URL(URL);
const isLocal = ['localhost', '127.0.0.1', '::1'].includes(parsedUrl.hostname);
if (!isLocal && process.env.ALLOW_REMOTE_TEST_SUITE !== 'true') {
  fatal('Refusing to run against a non-local Supabase URL. Set ALLOW_REMOTE_TEST_SUITE=true only for a dedicated test project.');
}
console.log(`Target: ${parsedUrl.origin} [${isLocal ? 'local' : 'REMOTE TEST (explicit opt-in)'}]`);

let failures = 0;
const pass = (label, detail = '') => console.log(`PASS: ${label}${detail ? ` — ${detail}` : ''}`);
const failCheck = (label, detail) => {
  failures += 1;
  console.error(`FAIL: ${label} — ${detail}`);
};

async function expectDenied(label, fn) {
  const res = await fn();
  if (res?.error) return pass(label, res.error.message.slice(0, 140));
  if (Array.isArray(res?.data) && res.data.length === 0) return pass(label, 'RLS returned 0 rows');
  failCheck(label, `expected denial, got ${JSON.stringify(res?.data)?.slice(0, 200)}`);
}

async function expectSuccess(label, fn) {
  const res = await fn();
  if (res?.error) return failCheck(label, res.error.message), null;
  pass(label);
  return res.data;
}

async function main() {
  let service;
  let adminUserClient;
  let userClient;
  let adminUser;
  let userAUser;
  let subjectId;
  let achievementId;
  let password;

  try {
    service = createClient(URL, SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const stamp = Date.now();
    const adminEmail = `phase1-admin-${stamp}@example.test`;
    const userEmail = `phase1-user-${stamp}@example.test`;
    password = randomBytes(18).toString('base64url');
    const adminPassword = randomBytes(18).toString('base64url');

    const createdAdmin = await service.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      app_metadata: { role: 'admin' },
    });
    if (createdAdmin.error) throw createdAdmin.error;
    adminUser = createdAdmin.data.user;

    const createdUser = await service.auth.admin.createUser({
      email: userEmail,
      password,
      email_confirm: true,
      app_metadata: { role: 'user' },
    });
    if (createdUser.error) throw createdUser.error;
    userAUser = createdUser.data.user;

    // __PART2__
    const { data: subject, error: subjectError } = await service
      .from('subjects')
      .insert({
        slug: `phase1-${stamp}`,
        name: 'Phase 1 Security Test',
        description: 'Temporary test fixture',
        difficulty: 'Beginner',
        is_published: true,
        nodes_count: 3,
        version: 1,
      })
      .select('id')
      .single();
    if (subjectError) throw subjectError;
    subjectId = subject.id;

    const { error: nodesError } = await service.from('skill_nodes').insert([
      {
        subject_id: subjectId,
        node_id: 'prereq',
        title: 'Prereq',
        content_type: 'quiz',
        xp_reward: 100,
        currency_rewards: { hint_tokens: 1 },
        prerequisites: [],
        position_x: 0,
        position_y: 0,
        difficulty: 1,
        is_published: true,
        version: 1,
      },
      {
        subject_id: subjectId,
        node_id: 'main',
        title: 'Main',
        content_type: 'quiz',
        xp_reward: 200,
        currency_rewards: {},
        prerequisites: ['prereq'],
        position_x: 1,
        position_y: 0,
        difficulty: 1,
        is_published: true,
        version: 1,
      },
      {
        subject_id: subjectId,
        node_id: 'race',
        title: 'Race',
        content_type: 'quiz',
        xp_reward: 50,
        currency_rewards: {},
        prerequisites: [],
        position_x: 2,
        position_y: 0,
        difficulty: 1,
        is_published: true,
        version: 1,
      },
    ]);
    if (nodesError) throw nodesError;

    const { error: hintsError } = await service.from('hint_definitions').insert(
      [1, 2, 3].map((tier) => ({
        subject_id: subjectId,
        node_id: 'main',
        tier,
        title: `Hint ${tier}`,
        content: 'Temporary test hint',
        token_cost: tier === 1 ? 2 : tier === 2 ? 5 : 999,
        unlock_condition: null,
        is_auto_unlock: false,
      }))
    );
    if (hintsError) throw hintsError;

    const { error: configError } = await service.from('lives_configs').insert({
        subject_id: subjectId,
        initial_lives: 3,
        max_lives: 5,
        continue_token_cost: 100,
        auto_earn_enabled: true,
        auto_earn_interval_minutes: 1,
        auto_earn_amount: 2,
      })
      .select('id')
      .single();
    if (configError) throw configError;

    const { data: achievement, error: achievementError } = await service
      .from('achievements')
      .insert({
        slug: `phase1-achievement-${stamp}`,
        name: 'Phase 1 Test Achievement',
        category: 'test',
        criteria: {},
        xp_reward: 0,
        is_active: true,
      })
      .select('id')
      .single();
    if (achievementError) throw achievementError;
    achievementId = achievement.id;

    const { error: subscriptionError } = await service.from('user_subscriptions').insert({
      user_id: userAUser.id,
      stripe_customer_id: 'cus_test',
      stripe_subscription_id: 'sub_test',
      stripe_price_id: 'price_test',
      tier: 'free',
      status: 'active',
    });
    if (subscriptionError) throw subscriptionError;

    adminUserClient = createClient(URL, ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    userClient = createClient(URL, ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const adminSignIn = await adminUserClient.auth.signInWithPassword({
      email: adminEmail,
      password: adminPassword,
    });
    if (adminSignIn.error) throw adminSignIn.error;

    const userSignIn = await userClient.auth.signInWithPassword({
      email: userEmail,
      password,
    });
    if (userSignIn.error) throw userSignIn.error;

    // 1. Admin gate (server-side, reads auth.users)
    const adminCheck = await adminUserClient.rpc('admin_has_access');
    if (!adminCheck.error && adminCheck.data === true) pass('admin_has_access true for admin');
    else failCheck('admin_has_access admin', JSON.stringify({ error: adminCheck.error?.message, data: adminCheck.data }));

    const userCheck = await userClient.rpc('admin_has_access');
    if (!userCheck.error && userCheck.data === false) pass('admin_has_access false for normal user');
    else failCheck('admin_has_access normal', JSON.stringify({ error: userCheck.error?.message, data: userCheck.data }));

    // 2. Profile billing fields are not client-writable; non-billing fields still are.
    const billingUpdate = await userClient.from('profiles')
      .update({ subscription_tier: 'pro', subscription_status: 'active', stripe_customer_id: 'cus_hacked' })
      .eq('id', userAUser.id)
      .select('id');
    if (billingUpdate.error || (Array.isArray(billingUpdate.data) && billingUpdate.data.length === 0)) {
      pass('normal user cannot update profile billing fields', billingUpdate.error?.message ?? 'RLS returned 0 rows');
    } else {
      failCheck('normal user cannot update profile billing fields', JSON.stringify(billingUpdate.data));
    }

    const profileAfter = await service.from('profiles')
      .select('subscription_tier,subscription_status,stripe_customer_id')
      .eq('id', userAUser.id)
      .single();
    if (!profileAfter.error && profileAfter.data.subscription_tier === 'free' && profileAfter.data.stripe_customer_id == null) {
      pass('profile billing remains free/null after attempt');
    } else failCheck('profile billing remains free/null', JSON.stringify(profileAfter.data));

    const bioUpdate = await userClient.from('profiles').update({ bio: 'phase1-test' }).eq('id', userAUser.id).select('bio');
    if (!bioUpdate.error && bioUpdate.data?.[0]?.bio === 'phase1-test') {
      pass('normal user can still update non-billing profile fields');
    } else failCheck('normal user non-billing profile update', JSON.stringify(bioUpdate));

    // 3. Subscriptions: service_role only.
    const subUpdate = await userClient.from('user_subscriptions')
      .update({ tier: 'pro', status: 'active' })
      .eq('user_id', userAUser.id)
      .select('id');
    if (subUpdate.error || (Array.isArray(subUpdate.data) && subUpdate.data.length === 0)) {
      pass('normal user cannot update user_subscriptions', subUpdate.error?.message ?? 'RLS returned 0 rows');
    } else failCheck('normal user cannot update user_subscriptions', JSON.stringify(subUpdate.data));

    const subAfter = await service.from('user_subscriptions').select('tier,status').eq('user_id', userAUser.id).single();
    if (!subAfter.error && subAfter.data.tier === 'free') pass('subscription remains free after attempt');
    else failCheck('subscription remains free', JSON.stringify(subAfter.data));

    await expectDenied('normal user cannot insert user_subscriptions', () =>
      userClient.from('user_subscriptions').insert({
        user_id: userAUser.id,
        stripe_customer_id: 'cus_new',
        stripe_subscription_id: 'sub_new',
        stripe_price_id: 'price_test',
        tier: 'pro',
        status: 'active',
      }).select('id')
    );

    // 4. Direct table writes denied (RLS + revoked grants).
    await expectDenied('normal user cannot insert user_progressions', () =>
      userClient.from('user_progressions').insert({
        user_id: userAUser.id,
        subject_id: subjectId,
        wallet: { xp: 999999, hint_tokens: 999, continue_tokens: 999, skill_points: 999 },
        total_xp: 999999,
        current_level: 999,
        streak_days: 999,
      }).select('id')
    );
    await expectDenied('normal user cannot insert node_progress', () =>
      userClient.from('node_progress').insert({
        user_id: userAUser.id,
        subject_id: subjectId,
        node_id: 'race',
        status: 'completed',
        attempts: 1,
        best_score: 100,
        lives_lost: 0,
        hints_used: 0,
        time_spent_seconds: 0,
        mastery_level: 'mastered',
      }).select('id')
    );
    await expectDenied('normal user cannot insert user_lives', () =>
      userClient.from('user_lives').insert({
        user_id: userAUser.id,
        subject_id: subjectId,
        current_lives: 99,
        max_lives: 99,
        total_lives_lost: 0,
        total_lives_earned: 0,
        continues_used: 0,
      }).select('id')
    );
    await expectDenied('normal user cannot insert user_hints', () =>
      userClient.from('user_hints').insert({
        user_id: userAUser.id,
        subject_id: subjectId,
        node_id: 'main',
        tier: 1,
        is_unlocked: true,
      }).select('id')
    );
    await expectDenied('normal user cannot insert user_achievements', () =>
      userClient.from('user_achievements').insert({ user_id: userAUser.id, achievement_id: achievementId }).select('id')
    );
    await expectDenied('normal user cannot insert game_sessions', () =>
      userClient.from('game_sessions').insert({
        user_id: userAUser.id,
        subject_id: subjectId,
        session_data: {},
        progression_state: {},
        time_spent_seconds: 0,
      }).select('id')
    );
    await expectDenied('normal user cannot update lives_configs', () =>
      userClient.from('lives_configs').update({ initial_lives: 99 }).eq('subject_id', subjectId).select('id')
    );
    await expectDenied('normal user cannot update hint_definitions', () =>
      userClient.from('hint_definitions')
        .update({ token_cost: 1 })
        .eq('subject_id', subjectId)
        .eq('node_id', 'main')
        .eq('tier', 1)
        .select('id')
    );
    await expectDenied('normal user cannot insert leaderboard_entries', () =>
      userClient.from('leaderboard_entries').insert({
        user_id: userAUser.id,
        subject_id: subjectId,
        leaderboard_type: 'xp',
        score: 999999,
      }).select('id')
    );

    // 5. Public/own reads still work.
    const readHints = await userClient.from('hint_definitions').select('id').limit(1);
    if (!readHints.error) pass('public read of hint_definitions still works');
    else failCheck('public read hint_definitions', readHints.error.message);

    const readLives = await userClient.from('lives_configs').select('id').limit(1);
    if (!readLives.error) pass('public read of lives_configs still works');
    else failCheck('public read lives_configs', readLives.error.message);

    const readLb = await userClient.from('leaderboard_entries').select('id').limit(1);
    if (!readLb.error) pass('public read of leaderboard_entries still works');
    else failCheck('public read leaderboard_entries', readLb.error.message);

    // 6. complete_node: prerequisites, server-defined XP, idempotence, concurrency.
    const preReqFail = await userClient.rpc('complete_node', {
      p_subject_id: subjectId,
      p_node_id: 'main',
      p_score: 100,
    });
    if (preReqFail.error && /prerequisites not completed/i.test(preReqFail.error.message)) {
      pass('complete_node enforces prerequisites');
    } else {
      failCheck('complete_node prerequisites', JSON.stringify({ error: preReqFail.error?.message, data: preReqFail.data }));
    }

    const preReq = await expectSuccess('complete_node awards server-defined XP', () =>
      userClient.rpc('complete_node', { p_subject_id: subjectId, p_node_id: 'prereq', p_score: 100 })
    );
    if (preReq && preReq.xp_awarded === 100) pass('prereq XP is server-defined (100)');
    else failCheck('prereq XP amount', JSON.stringify(preReq));

    const repeat = await userClient.rpc('complete_node', { p_subject_id: subjectId, p_node_id: 'prereq', p_score: 100 });
    if (!repeat.error && repeat.data?.xp_awarded === 0 && repeat.data?.total_xp === preReq.total_xp) {
      pass('repeat complete_node does not re-award XP');
    } else failCheck('repeat complete_node idempotence', JSON.stringify(repeat));

    const mainResult = await userClient.rpc('complete_node', { p_subject_id: subjectId, p_node_id: 'main', p_score: 100 });
    if (!mainResult.error && mainResult.data?.xp_awarded === 200 && mainResult.data?.total_xp === preReq.total_xp + 200) {
      pass('main completes after prerequisite and awards 200');
    } else failCheck('main completion/XP', JSON.stringify(mainResult));

    const beforeRace = mainResult.data?.total_xp ?? 0;
    const [raceA, raceB] = await Promise.all([
      userClient.rpc('complete_node', { p_subject_id: subjectId, p_node_id: 'race', p_score: 100 }),
      userClient.rpc('complete_node', { p_subject_id: subjectId, p_node_id: 'race', p_score: 100 }),
    ]);
    const raceSum = [raceA, raceB].filter((r) => !r.error).reduce((sum, r) => sum + (r.data?.xp_awarded ?? 0), 0);
    const raceRow = await service.from('user_progressions').select('total_xp').eq('user_id', userAUser.id).eq('subject_id', subjectId).single();
    if (!raceA.error && !raceB.error && raceSum === 50 && raceRow.data?.total_xp === beforeRace + 50) {
      pass('concurrent complete_node awards XP once');
    } else {
      failCheck('concurrent complete_node double-award guard', JSON.stringify({ raceA, raceB, total: raceRow.data?.total_xp, beforeRace }));
    }

    await expectDenied('complete_node rejects score > 100', () =>
      userClient.rpc('complete_node', { p_subject_id: subjectId, p_node_id: 'race', p_score: 101 })
    );
    await expectDenied('complete_node rejects negative score', () =>
      userClient.rpc('complete_node', { p_subject_id: subjectId, p_node_id: 'race', p_score: -1 })
    );

    // 7. spend_hint: server-side cost, deduction, idempotence, insufficient tokens.
    const hint1 = await userClient.rpc('spend_hint', { p_subject_id: subjectId, p_node_id: 'main', p_tier: 1 });
    if (!hint1.error && hint1.data?.cost === 2 && hint1.data?.hint_tokens_remaining === 2) {
      pass('spend_hint charges server-side cost and deducts tokens');
    } else failCheck('spend_hint cost/deduction', JSON.stringify(hint1));

    const hint2 = await userClient.rpc('spend_hint', { p_subject_id: subjectId, p_node_id: 'main', p_tier: 1 });
    if (!hint2.error && hint2.data?.already_unlocked === true && hint2.data?.cost === 0) {
      pass('spend_hint is idempotent (no double charge)');
    } else failCheck('spend_hint idempotent', JSON.stringify(hint2));

    const hint3 = await userClient.rpc('spend_hint', { p_subject_id: subjectId, p_node_id: 'main', p_tier: 3 });
    if (hint3.error) pass('spend_hint rejects unaffordable tier');
    else failCheck('spend_hint insufficient tokens', JSON.stringify(hint3.data));

    // 8. Lives: positive-only consume, server-time restore, no client amount.
    await expectDenied('consume_lives rejects zero', () =>
      userClient.rpc('consume_lives', { p_subject_id: subjectId, p_amount: 0 })
    );
    await expectDenied('consume_lives rejects negative', () =>
      userClient.rpc('consume_lives', { p_subject_id: subjectId, p_amount: -1 })
    );
    const consumed = await userClient.rpc('consume_lives', { p_subject_id: subjectId, p_amount: 1 });
    if (!consumed.error && consumed.data?.consumed === 1 && consumed.data?.remaining === 2) {
      pass('consume_lives accepts positive amounts only and clamps');
    } else failCheck('consume_lives positive amount', JSON.stringify(consumed));

    // Force a known state to test restore_lives server-side cooldown/amount.
    await service.from('user_lives')
      .update({ current_lives: 3, last_auto_earn_at: new Date().toISOString() })
      .eq('user_id', userAUser.id)
      .eq('subject_id', subjectId);

    const cooldown = await userClient.rpc('restore_lives', { p_subject_id: subjectId });
    if (!cooldown.error && cooldown.data?.earned === 0 && cooldown.data?.reason === 'cooldown') {
      pass('restore_lives enforces server-side cooldown');
    } else failCheck('restore_lives cooldown', JSON.stringify(cooldown));

    await service.from('user_lives')
      .update({ last_auto_earn_at: new Date(Date.now() - 2 * 60 * 1000).toISOString() })
      .eq('user_id', userAUser.id)
      .eq('subject_id', subjectId);

    const restored = await userClient.rpc('restore_lives', { p_subject_id: subjectId });
    if (!restored.error && restored.data?.earned === 2 && restored.data?.current_lives === 5) {
      pass('restore_lives grants server-configured amount, no client amount');
    } else failCheck('restore_lives grant', JSON.stringify(restored));

    await expectDenied('restore_lives has no client amount parameter', () =>
      userClient.rpc('restore_lives', { p_subject_id: subjectId, p_amount: 100 })
    );

    // 9. user_metadata escalation cannot change app_metadata or admin access.
    const metaUpdate = await userClient.auth.updateUser({ data: { role: 'admin' } });
    if (metaUpdate.error) failCheck('user_metadata escalation update', metaUpdate.error.message);

    const me = await userClient.auth.getUser();
    if (me.data?.user?.app_metadata?.role !== 'admin') {
      pass('user_metadata.role does not change app_metadata.role');
    } else failCheck('app_metadata.role after escalation', JSON.stringify(me.data?.user?.app_metadata));

    const afterEsc = await userClient.rpc('admin_has_access');
    if (!afterEsc.error && afterEsc.data === false) pass('admin_has_access stays false after user_metadata escalation');
    else failCheck('admin_has_access after escalation', JSON.stringify(afterEsc));

    // 10. Progression writes still denied after RPC-created row; reads work.
    await expectDenied('normal user cannot update progression wallet', () =>
      userClient.from('user_progressions')
        .update({ wallet: { xp: 999999, hint_tokens: 999, continue_tokens: 999, skill_points: 999 }, total_xp: 999999 })
        .eq('user_id', userAUser.id)
        .eq('subject_id', subjectId)
        .select('id')
    );

    const ownProgress = await userClient.from('user_progressions')
      .select('wallet,total_xp,current_level')
      .eq('user_id', userAUser.id)
      .eq('subject_id', subjectId)
      .single();
    if (!ownProgress.error) pass('user can still read own progression');
    else failCheck('read own progression', ownProgress.error.message);
  } catch (error) {
    failures += 1;
    console.error(`FAIL: setup/assertion error — ${error.message}`);
  } finally {
    try {
      if (userAUser?.id) await service.auth.admin.deleteUser(userAUser.id);
      if (adminUser?.id) await service.auth.admin.deleteUser(adminUser.id);
      if (achievementId) await service.from('achievements').delete().eq('id', achievementId);
      if (subjectId) await service.from('subjects').delete().eq('id', subjectId);
    } catch (cleanupError) {
      console.warn(`Cleanup warning: ${cleanupError.message}`);
    }

    console.log('');
    if (failures === 0) console.log('ALL CHECKS PASSED');
    else console.error(`${failures} CHECK(S) FAILED`);
    process.exit(failures === 0 ? 0 : 1);
  }
}

main().catch((error) => {
  console.error(`FATAL: ${error.message}`);
  process.exit(1);
});