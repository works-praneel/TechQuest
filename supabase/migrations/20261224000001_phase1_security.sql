-- Phase 1: security hardening. This migration does NOT seed any content.
--
-- Client writes to billing/progression/lives/hints/achievements/sessions are
-- removed. All mutations go through SECURITY DEFINER RPCs that derive the user
-- from auth.uid() and validate input. Content tables are read-only to clients.
-- RPCs raise clear errors when required fixture rows are missing.
--
-- NOTE: ID mapping between the web app's JSON content IDs and DB UUIDs is a
-- Phase 3 task. RPCs take (subject uuid, node_id text) and fail clearly when
-- the referenced content/config is absent.

-- ---------------------------------------------------------------------------
-- Admin gate: reads auth.users directly, so it is fresh even if the JWT is
-- stale. Returns false for anon/no user and never grants on error.
-- ---------------------------------------------------------------------------
create or replace function public.admin_has_access()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    where u.id = auth.uid()
      and coalesce(u.raw_app_meta_data ->> 'role', '') = 'admin'
  );
$$;

revoke all on function public.admin_has_access() from public;
revoke all on function public.admin_has_access() from anon;
grant execute on function public.admin_has_access() to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Helpers (private schema; not exposed through PostgREST).
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.level_for_xp(p_total_xp bigint)
returns integer
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_level integer := 1;
  v_required integer := 100;
  v_accumulated bigint := 0;
begin
  if p_total_xp is null or p_total_xp <= 0 then
    return 1;
  end if;

  while v_accumulated + v_required <= p_total_xp loop
    v_accumulated := v_accumulated + v_required;
    v_level := v_level + 1;
    v_required := floor(100 * power(v_level, 1.5))::integer;
  end loop;

  return v_level;
end;
$$;

create or replace function private.ensure_progression(p_user uuid, p_subject uuid)
returns public.user_progressions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.user_progressions;
begin
  insert into public.user_progressions (user_id, subject_id, wallet, total_xp, current_level, streak_days, last_active_at)
  values (
    p_user,
    p_subject,
    '{"xp":0,"hint_tokens":3,"continue_tokens":1,"skill_points":0}'::jsonb,
    0,
    1,
    0,
    now()
  )
  on conflict (user_id, subject_id) do nothing;

  select * into v_row
  from public.user_progressions
  where user_id = p_user and subject_id = p_subject
  for update;

  return v_row;
end;
$$;

revoke all on function private.level_for_xp(bigint) from public;
revoke all on function private.ensure_progression(uuid, uuid) from public;

-- ---------------------------------------------------------------------------
-- profiles: only service_role / postgres / the signup trigger may change
-- billing fields. anon/authenticated inserts are forced to free/inactive;
-- updates that change billing columns or id raise 42501. Non-billing profile
-- fields remain editable through the existing row-ownership policy.
-- ---------------------------------------------------------------------------
create or replace function private.protect_profile_billing()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_claims jsonb := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb);
  v_role text := coalesce(v_claims ->> 'role', '');
begin
  -- service_role (Stripe webhooks/admin scripts) may write anything.
  if v_role = 'service_role' then
    return new;
  end if;

  -- No JWT claims: postgres/direct SQL or the signup trigger. Allow.
  if v_role = '' then
    return new;
  end if;

  -- anon/authenticated: force safe values on insert; reject changes on update.
  if tg_op = 'INSERT' then
    new.subscription_tier := 'free';
    new.subscription_status := 'inactive';
    new.stripe_customer_id := null;
    new.subscription_period_end := null;
    return new;
  end if;

  if new.subscription_tier is distinct from old.subscription_tier
     or new.subscription_status is distinct from old.subscription_status
     or new.stripe_customer_id is distinct from old.stripe_customer_id
     or new.subscription_period_end is distinct from old.subscription_period_end
     or new.id is distinct from old.id then
    raise exception 'profile billing fields can only be modified by service_role'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_profile_billing() from public;
grant execute on function private.protect_profile_billing() to authenticated, anon;

create trigger enforce_profile_billing
before insert or update on public.profiles
for each row execute function private.protect_profile_billing();

-- ---------------------------------------------------------------------------
-- user_subscriptions: service_role only for writes.
-- ---------------------------------------------------------------------------
drop policy if exists "Users can insert own subscriptions" on public.user_subscriptions;
drop policy if exists "Users can update own subscriptions" on public.user_subscriptions;
revoke insert, update, delete on public.user_subscriptions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Content tables: read-only to clients (public read where needed).
-- ---------------------------------------------------------------------------
alter table public.lives_configs enable row level security;
alter table public.hint_definitions enable row level security;
alter table public.leaderboard_entries enable row level security;

drop policy if exists "lives_configs are publicly readable" on public.lives_configs;
create policy "lives_configs are publicly readable" on public.lives_configs
  for select to anon, authenticated using (true);

drop policy if exists "hint_definitions are publicly readable" on public.hint_definitions;
create policy "hint_definitions are publicly readable" on public.hint_definitions
  for select to anon, authenticated using (true);

drop policy if exists "leaderboard_entries are publicly readable" on public.leaderboard_entries;
create policy "leaderboard_entries are publicly readable" on public.leaderboard_entries
  for select to anon, authenticated using (true);

revoke insert, update, delete on public.lives_configs from anon, authenticated;
revoke insert, update, delete on public.hint_definitions from anon, authenticated;
revoke insert, update, delete on public.leaderboard_entries from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Progression/lives/hints/achievements/sessions: SELECT own rows only.
-- Writes move to RPCs (see below).
-- ---------------------------------------------------------------------------
drop policy if exists "Users can insert own progression" on public.user_progressions;
drop policy if exists "Users can update own progression" on public.user_progressions;

drop policy if exists "Users can insert own node progress" on public.node_progress;
drop policy if exists "Users can update own node progress" on public.node_progress;

drop policy if exists "Users can insert own lives" on public.user_lives;
drop policy if exists "Users can update own lives" on public.user_lives;

drop policy if exists "Users can insert own hints" on public.user_hints;
drop policy if exists "Users can update own hints" on public.user_hints;

drop policy if exists "Users can insert own achievements" on public.user_achievements;

drop policy if exists "Users can insert own sessions" on public.game_sessions;
drop policy if exists "Users can update own sessions" on public.game_sessions;

revoke insert, update, delete on public.user_progressions from anon, authenticated;
revoke insert, update, delete on public.node_progress from anon, authenticated;
revoke insert, update, delete on public.user_lives from anon, authenticated;
revoke insert, update, delete on public.user_hints from anon, authenticated;
revoke insert, update, delete on public.user_achievements from anon, authenticated;
revoke insert, update, delete on public.game_sessions from anon, authenticated;



-- ---------------------------------------------------------------------------
-- complete_node: server-authoritative XP/currency, prerequisites, and
-- idempotent awards (row locks prevent double awards on concurrent calls).
-- Rewards come from skill_nodes, never from game_sessions.
-- ---------------------------------------------------------------------------
create or replace function public.complete_node(
  p_subject_id uuid,
  p_node_id text,
  p_score integer,
  p_time_spent_seconds integer default 0,
  p_hints_used integer default 0,
  p_lives_lost integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_node public.skill_nodes%rowtype;
  v_progress public.node_progress%rowtype;
  v_prog public.user_progressions%rowtype;
  v_new_attempts integer;
  v_new_best integer;
  v_new_lives_lost integer;
  v_new_hints_used integer;
  v_new_time bigint;
  v_new_status text;
  v_new_mastery text;
  v_completed_at timestamptz;
  v_xp_awarded integer := 0;
  v_new_total_xp bigint;
  v_new_level integer;
  v_new_wallet jsonb;
  v_reward record;
  v_key text;
  v_amount integer;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if p_score is null or p_score < 0 or p_score > 100 then
    raise exception 'score must be between 0 and 100' using errcode = '22023';
  end if;
  if p_time_spent_seconds is null or p_time_spent_seconds < 0 or p_time_spent_seconds > 86400 then
    raise exception 'time_spent_seconds must be between 0 and 86400' using errcode = '22023';
  end if;
  if p_hints_used is null or p_hints_used < 0 then
    raise exception 'hints_used must be non-negative' using errcode = '22023';
  end if;
  if p_lives_lost is null or p_lives_lost < 0 then
    raise exception 'lives_lost must be non-negative' using errcode = '22023';
  end if;

  select * into v_node
  from public.skill_nodes
  where subject_id = p_subject_id
    and node_id = p_node_id
    and is_published = true;

  if not found then
    raise exception 'skill node not found or not published for subject' using errcode = 'P0002';
  end if;

  if v_node.prerequisites is not null and array_length(v_node.prerequisites, 1) > 0 then
    if exists (
      select 1
      from unnest(v_node.prerequisites) as prereq(node_id)
      where not exists (
        select 1
        from public.node_progress np
        where np.user_id = v_user
          and np.subject_id = p_subject_id
          and np.node_id = prereq.node_id
          and np.completed_at is not null
      )
    ) then
      raise exception 'prerequisites not completed' using errcode = '22023';
    end if;
  end if;

  v_prog := private.ensure_progression(v_user, p_subject_id);

  insert into public.node_progress
    (user_id, subject_id, node_id, status, attempts, best_score, lives_lost, hints_used, time_spent_seconds, version, last_active_at)
  values
    (v_user, p_subject_id, p_node_id, 'in_progress', 1, p_score, p_lives_lost, p_hints_used, p_time_spent_seconds, 1, now())
  on conflict (user_id, subject_id, node_id) do nothing;

  select * into v_progress
  from public.node_progress
  where user_id = v_user
    and subject_id = p_subject_id
    and node_id = p_node_id
  for update;

  v_completed_at := v_progress.completed_at;
  v_new_attempts := v_progress.attempts + 1;
  v_new_best := greatest(v_progress.best_score, p_score);
  v_new_lives_lost := v_progress.lives_lost + p_lives_lost;
  v_new_hints_used := v_progress.hints_used + p_hints_used;
  v_new_time := v_progress.time_spent_seconds + p_time_spent_seconds;


  if v_progress.completed_at is null and p_score >= 70 then
    v_xp_awarded := v_node.xp_reward;
    v_new_total_xp := v_prog.total_xp + v_xp_awarded;
    v_new_level := private.level_for_xp(v_new_total_xp);

    v_new_wallet := coalesce(v_prog.wallet, '{}'::jsonb)
      || jsonb_build_object(
        'xp',
        coalesce((v_prog.wallet ->> 'xp')::integer, 0) + v_xp_awarded
      );

    for v_reward in
      select r.key, r.value
      from jsonb_each_text(coalesce(v_node.currency_rewards, '{}'::jsonb)) as r
    loop
      v_key := v_reward.key;
      v_amount := (v_reward.value)::integer;

      if v_key in ('hint_tokens', 'continue_tokens', 'skill_points') then
        v_new_wallet := v_new_wallet || jsonb_build_object(
          v_key,
          coalesce((v_new_wallet ->> v_key)::integer, 0) + v_amount
        );
      end if;
    end loop;

    if p_score >= 100 and v_new_hints_used = 0 and v_new_lives_lost = 0 then
      v_new_status := 'mastered';
      v_new_mastery := 'mastered';
    else
      v_new_status := 'completed';
      v_new_mastery := case
        when p_score >= 90 and v_new_hints_used <= 1 then 'proficient'
        else 'basic'
      end;
    end if;

    v_completed_at := now();
  else
    v_new_total_xp := v_prog.total_xp;
    v_new_level := v_prog.current_level;
    v_new_wallet := v_prog.wallet;

    if v_progress.completed_at is not null then
      v_new_status := v_progress.status;
      v_new_mastery := v_progress.mastery_level;
    else
      v_new_status := 'in_progress';
      v_new_mastery := 'none';
    end if;
  end if;

  update public.node_progress
  set attempts = v_new_attempts,
      best_score = v_new_best,
      lives_lost = v_new_lives_lost,
      hints_used = v_new_hints_used,
      time_spent_seconds = v_new_time,
      status = v_new_status,
      mastery_level = v_new_mastery,
      completed_at = v_completed_at,
      version = v_progress.version + 1,
      updated_at = now()
  where id = v_progress.id;

  update public.user_progressions
  set wallet = v_new_wallet,
      total_xp = v_new_total_xp,
      current_level = v_new_level,
      last_active_at = now(),
      version = v_prog.version + 1
  where id = v_prog.id;

  return jsonb_build_object(
    'ok', true,
    'node_id', p_node_id,
    'xp_awarded', v_xp_awarded,
    'total_xp', v_new_total_xp,
    'level', v_new_level,
    'status', v_new_status,
    'completed', v_completed_at is not null
  );
end;
$$;



-- ---------------------------------------------------------------------------
-- spend_hint: validates the definition and its server-side token cost,
-- decrements the wallet atomically, and unlocks the hint. Idempotent.
-- ---------------------------------------------------------------------------
create or replace function public.spend_hint(
  p_subject_id uuid,
  p_node_id text,
  p_tier integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_hint public.hint_definitions%rowtype;
  v_prog public.user_progressions%rowtype;
  v_existing public.user_hints%rowtype;
  v_cost integer;
  v_wallet jsonb;
  v_remaining integer;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if p_tier is null or p_tier < 1 or p_tier > 3 then
    raise exception 'tier must be between 1 and 3' using errcode = '22023';
  end if;

  select * into v_hint
  from public.hint_definitions
  where subject_id = p_subject_id
    and node_id = p_node_id
    and tier = p_tier;

  if not found then
    raise exception 'hint definition not found' using errcode = 'P0002';
  end if;

  v_prog := private.ensure_progression(v_user, p_subject_id);

  select * into v_existing
  from public.user_hints
  where user_id = v_user
    and subject_id = p_subject_id
    and node_id = p_node_id
    and tier = p_tier;

  if found and v_existing.is_unlocked then
    return jsonb_build_object('ok', true, 'already_unlocked', true, 'cost', 0);
  end if;

  v_cost := v_hint.token_cost;
  v_wallet := coalesce(v_prog.wallet, '{}'::jsonb);

  if (v_wallet -> 'hint_tokens') is null
     or (v_wallet ->> 'hint_tokens')::integer < v_cost then
    raise exception 'insufficient hint tokens' using errcode = '22023';
  end if;

  v_remaining := (v_wallet ->> 'hint_tokens')::integer - v_cost;

  update public.user_progressions
  set wallet = jsonb_set(v_wallet, '{hint_tokens}', to_jsonb(v_remaining)),
      last_active_at = now(),
      version = v_prog.version + 1
  where id = v_prog.id;

  insert into public.user_hints (user_id, subject_id, node_id, tier, is_unlocked, unlocked_at)
  values (v_user, p_subject_id, p_node_id, p_tier, true, now())
  on conflict (user_id, subject_id, node_id, tier)
  do update set
    is_unlocked = true,
    unlocked_at = coalesce(public.user_hints.unlocked_at, now());

  insert into public.node_progress
    (user_id, subject_id, node_id, status, attempts, best_score, lives_lost, hints_used, time_spent_seconds, version, last_active_at)
  values
    (v_user, p_subject_id, p_node_id, 'locked', 0, 0, 0, 1, 0, 1, now())
  on conflict (user_id, subject_id, node_id)
  do update set hints_used = public.node_progress.hints_used + 1;

  return jsonb_build_object(
    'ok', true,
    'already_unlocked', false,
    'cost', v_cost,
    'hint_tokens_remaining', v_remaining
  );
end;
$$;



-- ---------------------------------------------------------------------------
-- consume_lives: positive amounts only; clamps to the current balance.
-- ---------------------------------------------------------------------------
create or replace function public.consume_lives(p_subject_id uuid, p_amount integer)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_config public.lives_configs%rowtype;
  v_lives public.user_lives%rowtype;
  v_consumed integer;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'amount must be a positive integer' using errcode = '22023';
  end if;

  select * into v_config
  from public.lives_configs
  where subject_id = p_subject_id;

  if not found then
    raise exception 'lives config not found for subject' using errcode = 'P0002';
  end if;

  insert into public.user_lives
    (user_id, subject_id, current_lives, max_lives, total_lives_lost, total_lives_earned, continues_used, version, last_updated_at)
  values
    (v_user, p_subject_id, v_config.initial_lives, v_config.max_lives, 0, 0, 0, 1, now())
  on conflict (user_id, subject_id) do nothing;

  select * into v_lives
  from public.user_lives
  where user_id = v_user and subject_id = p_subject_id
  for update;

  v_consumed := least(p_amount, v_lives.current_lives);

  update public.user_lives
  set current_lives = v_lives.current_lives - v_consumed,
      total_lives_lost = v_lives.total_lives_lost + v_consumed,
      version = v_lives.version + 1,
      last_updated_at = now()
  where id = v_lives.id;

  return jsonb_build_object(
    'ok', true,
    'consumed', v_consumed,
    'remaining', v_lives.current_lives - v_consumed
  );
end;
$$;

-- ---------------------------------------------------------------------------
-- restore_lives: no client-supplied amount. Auto-earn amount/cap/interval are
-- derived from lives_configs and server time (now()).
-- ---------------------------------------------------------------------------
create or replace function public.restore_lives(p_subject_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_config public.lives_configs%rowtype;
  v_lives public.user_lives%rowtype;
  v_amount integer;
  v_eligible boolean;
  v_next timestamptz;
  v_interval interval;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  select * into v_config
  from public.lives_configs
  where subject_id = p_subject_id;

  if not found then
    raise exception 'lives config not found for subject' using errcode = 'P0002';
  end if;

  if v_config.auto_earn_amount is null or v_config.auto_earn_amount <= 0 then
    raise exception 'invalid lives config: auto_earn_amount must be positive' using errcode = '22023';
  end if;
  if v_config.auto_earn_interval_minutes is null or v_config.auto_earn_interval_minutes < 0 then
    raise exception 'invalid lives config: interval must not be negative' using errcode = '22023';
  end if;

  if not v_config.auto_earn_enabled then
    return jsonb_build_object('ok', true, 'earned', 0, 'reason', 'auto_earn_disabled');
  end if;

  v_interval := make_interval(mins => v_config.auto_earn_interval_minutes);

  insert into public.user_lives
    (user_id, subject_id, current_lives, max_lives, total_lives_lost, total_lives_earned, continues_used, version, last_updated_at)
  values
    (v_user, p_subject_id, v_config.initial_lives, v_config.max_lives, 0, 0, 0, 1, now())
  on conflict (user_id, subject_id) do nothing;

  select * into v_lives
  from public.user_lives
  where user_id = v_user and subject_id = p_subject_id
  for update;

  if v_lives.current_lives >= v_lives.max_lives then
    return jsonb_build_object(
      'ok', true,
      'earned', 0,
      'reason', 'max_lives',
      'current_lives', v_lives.current_lives
    );
  end if;

  v_eligible := v_lives.last_auto_earn_at is null
    or now() - v_lives.last_auto_earn_at >= v_interval;

  if not v_eligible then
    v_next := v_lives.last_auto_earn_at + v_interval;
    return jsonb_build_object(
      'ok', true,
      'earned', 0,
      'reason', 'cooldown',
      'next_eligible_at', v_next
    );
  end if;

  v_amount := least(v_config.auto_earn_amount, v_lives.max_lives - v_lives.current_lives);

  update public.user_lives
  set current_lives = v_lives.current_lives + v_amount,
      total_lives_earned = v_lives.total_lives_earned + v_amount,
      last_auto_earn_at = now(),
      version = v_lives.version + 1,
      last_updated_at = now()
  where id = v_lives.id;

  return jsonb_build_object(
    'ok', true,
    'earned', v_amount,
    'current_lives', v_lives.current_lives + v_amount,
    'next_eligible_at', now() + v_interval
  );
end;
$$;



-- ---------------------------------------------------------------------------
-- save_game_session: writes only the cache table. user_id is always derived
-- from auth.uid(); rewards are never calculated from this table.
-- ---------------------------------------------------------------------------
create or replace function public.save_game_session(
  p_session_id uuid default null,
  p_subject_id uuid default null,
  p_session_data jsonb default null,
  p_progression_state jsonb default null,
  p_lives_state jsonb default null,
  p_hints_state jsonb default null,
  p_current_node_id text default null,
  p_time_spent_seconds integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if p_subject_id is null then
    raise exception 'subject_id is required' using errcode = '22023';
  end if;

  if p_session_data is null or p_progression_state is null then
    raise exception 'session_data and progression_state are required' using errcode = '22023';
  end if;

  if p_time_spent_seconds is null or p_time_spent_seconds < 0 then
    raise exception 'time_spent_seconds must be non-negative' using errcode = '22023';
  end if;

  if p_session_id is null then
    insert into public.game_sessions
      (user_id, subject_id, session_data, progression_state, lives_state, hints_state, current_node_id, time_spent_seconds, save_reason, version)
    values
      (v_user, p_subject_id, p_session_data, p_progression_state, p_lives_state, p_hints_state, p_current_node_id, p_time_spent_seconds, 'auto', 1)
    returning id into v_id;

    return jsonb_build_object('ok', true, 'id', v_id);
  end if;

  update public.game_sessions
  set session_data = p_session_data,
      progression_state = p_progression_state,
      lives_state = p_lives_state,
      hints_state = p_hints_state,
      current_node_id = p_current_node_id,
      time_spent_seconds = p_time_spent_seconds,
      version = game_sessions.version + 1,
      updated_at = now()
  where id = p_session_id
    and user_id = v_user
    and subject_id = p_subject_id
  returning id into v_id;

  if v_id is null then
    raise exception 'game session not found' using errcode = 'P0002';
  end if;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

-- ---------------------------------------------------------------------------
-- save_node_progress: bookkeeping only (status/attempts/best/counters).
-- It does not write wallets, lives, tokens, or achievements and awards no XP.
-- Version checks prevent stale overwrites.
-- ---------------------------------------------------------------------------
create or replace function public.save_node_progress(
  p_subject_id uuid,
  p_progress jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_item jsonb;
  v_node_id text;
  v_status text;
  v_attempts integer;
  v_best integer;
  v_lives_lost integer;
  v_hints_used integer;
  v_time bigint;
  v_version integer;
  v_count integer := 0;
begin
  if v_user is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;

  if p_progress is null or jsonb_typeof(p_progress) <> 'array' then
    raise exception 'p_progress must be a JSON array' using errcode = '22023';
  end if;

  for v_item in select jsonb_array_elements(p_progress)
  loop
    v_node_id := v_item ->> 'node_id';
    v_status := v_item ->> 'status';
    v_attempts := (v_item ->> 'attempts')::integer;
    v_best := (v_item ->> 'best_score')::integer;
    v_lives_lost := (v_item ->> 'lives_lost')::integer;
    v_hints_used := (v_item ->> 'hints_used')::integer;
    v_time := (v_item ->> 'time_spent_seconds')::bigint;
    v_version := (v_item ->> 'version')::integer;

    if v_node_id is null or v_status is null then
      raise exception 'each node progress entry needs node_id and status' using errcode = '22023';
    end if;

    if v_status not in ('locked', 'available', 'in_progress') then
      raise exception 'invalid node status: %', v_status using errcode = '22023';
    end if;

    if v_attempts is null or v_attempts < 0
       or v_best is null or v_best < 0
       or v_lives_lost is null or v_lives_lost < 0
       or v_hints_used is null or v_hints_used < 0
       or v_time is null or v_time < 0
       or v_version is null or v_version < 1 then
      raise exception 'invalid numeric values in node progress entry' using errcode = '22023';
    end if;

    perform 1
    from public.skill_nodes
    where subject_id = p_subject_id
      and node_id = v_node_id
      and is_published = true;

    if not found then
      raise exception 'skill node not found for subject: %', v_node_id using errcode = 'P0002';
    end if;

    insert into public.node_progress
      (user_id, subject_id, node_id, status, attempts, best_score, lives_lost, hints_used, time_spent_seconds, version, last_active_at)
    values
      (v_user, p_subject_id, v_node_id, v_status, v_attempts, 0, v_lives_lost, v_hints_used, v_time, v_version, now())
    on conflict (user_id, subject_id, node_id)
    do update set
      status = case when node_progress.completed_at is null then excluded.status else node_progress.status end,
      attempts = greatest(node_progress.attempts, excluded.attempts),
      lives_lost = greatest(node_progress.lives_lost, excluded.lives_lost),
      hints_used = greatest(node_progress.hints_used, excluded.hints_used),
      time_spent_seconds = greatest(node_progress.time_spent_seconds, excluded.time_spent_seconds),
      version = excluded.version,
      last_active_at = now()
    where excluded.version > node_progress.version;

    v_count := v_count + 1;
  end loop;

  return jsonb_build_object('ok', true, 'saved', v_count);
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants: clients may execute only the validated RPCs. The service_role may
-- call them too; anon/public cannot. Private helpers are not exposed.
-- ---------------------------------------------------------------------------
revoke all on function public.complete_node(uuid, text, integer, integer, integer, integer) from public;
revoke all on function public.complete_node(uuid, text, integer, integer, integer, integer) from anon;
grant execute on function public.complete_node(uuid, text, integer, integer, integer, integer) to authenticated, service_role;

revoke all on function public.spend_hint(uuid, text, integer) from public;
revoke all on function public.spend_hint(uuid, text, integer) from anon;
grant execute on function public.spend_hint(uuid, text, integer) to authenticated, service_role;

revoke all on function public.consume_lives(uuid, integer) from public;
revoke all on function public.consume_lives(uuid, integer) from anon;
grant execute on function public.consume_lives(uuid, integer) to authenticated, service_role;

revoke all on function public.restore_lives(uuid) from public;
revoke all on function public.restore_lives(uuid) from anon;
grant execute on function public.restore_lives(uuid) to authenticated, service_role;

revoke all on function public.save_game_session(uuid, uuid, jsonb, jsonb, jsonb, jsonb, text, integer) from public;
revoke all on function public.save_game_session(uuid, uuid, jsonb, jsonb, jsonb, jsonb, text, integer) from anon;
grant execute on function public.save_game_session(uuid, uuid, jsonb, jsonb, jsonb, jsonb, text, integer) to authenticated, service_role;

revoke all on function public.save_node_progress(uuid, jsonb) from public;
revoke all on function public.save_node_progress(uuid, jsonb) from anon;
grant execute on function public.save_node_progress(uuid, jsonb) to authenticated, service_role;

-- __PHASE1_DONE__