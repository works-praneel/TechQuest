import { supabase } from './supabase';

// NOTE: Direct user_lives writes are disabled (Phase 1). Use consume_lives /
// restore_lives RPCs in ./supabase-rpc instead.

export const getUserLives = async (userId: string, subjectId: string) => {
  const { data, error } = await supabase
    .from('user_lives')
    .select('*')
    .eq('user_id', userId)
    .eq('subject_id', subjectId)
    .single();
  return { data, error };
};

// NOTE: Direct user_lives upserts are disabled (Phase 1). Use the
// consume_lives / restore_lives RPCs in ./supabase-rpc instead.

export const getLivesConfig = async (subjectId: string) => {
  const { data, error } = await supabase
    .from('lives_configs')
    .select('*')
    .eq('subject_id', subjectId)
    .single();
  return { data, error };
};

// NOTE: Direct user_hints writes are disabled (Phase 1). Use the spend_hint
// RPC in ./supabase-rpc instead.

export const getHintDefinitions = async (subjectId: string, nodeId: string) => {
  const { data, error } = await supabase
    .from('hint_definitions')
    .select('*')
    .eq('subject_id', subjectId)
    .eq('node_id', nodeId)
    .order('tier', { ascending: true });
  return { data, error };
};

export const getUserHints = async (userId: string, subjectId: string) => {
  const { data, error } = await supabase
    .from('user_hints')
    .select('*')
    .eq('user_id', userId)
    .eq('subject_id', subjectId);
  return { data, error };
};

// NOTE: Direct user_hints upserts are disabled (Phase 1). Use the spend_hint
// RPC in ./supabase-rpc instead.

// Sessions helpers
// NOTE: Direct game_session writes are disabled (Phase 1). Use the save_game_session
// RPC in ./supabase-rpc instead. game_sessions is a cache; rewards are never
// derived from it.

export const getGameSessions = async (userId: string, subjectId: string, limit = 10) => {
  const { data, error } = await supabase
    .from('game_sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('subject_id', subjectId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return { data, error };
};

// NOTE: Direct game_session creates/updates are disabled (Phase 1). Use the
// save_game_session RPC in ./supabase-rpc instead.

// Achievements helpers
export const getAchievements = async () => {
  const { data, error } = await supabase
    .from('achievements')
    .select('*')
    .eq('is_active', true)
    .order('category', { ascending: true });
  return { data, error };
};

export const getUserAchievements = async (userId: string) => {
  const { data, error } = await supabase
    .from('user_achievements')
    .select('*, achievements(*)')
    .eq('user_id', userId);
  return { data, error };
};

// Leaderboard helpers
export const getLeaderboard = async (subjectId: string | null, type: string, periodStart?: Date, periodEnd?: Date, limit = 100) => {
  let query = supabase
    .from('leaderboard_entries')
    .select('*, profiles(username, display_name, avatar_url)')
    .eq('leaderboard_type', type)
    .order('score', { ascending: false })
    .limit(limit);

  if (subjectId) {
    query = query.eq('subject_id', subjectId);
  }

  if (periodStart) {
    query = query.gte('period_start', periodStart.toISOString().split('T')[0]);
  }

  if (periodEnd) {
    query = query.lte('period_end', periodEnd.toISOString().split('T')[0]);
  }

  const { data, error } = await query;
  return { data, error };
};