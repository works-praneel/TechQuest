import { supabase } from './supabase';
import type { Json } from '@techquest/shared';

// Lives helpers
interface UserLivesInsert {
  user_id: string;
  subject_id: string;
  current_lives?: number;
  max_lives?: number;
  total_lives_lost?: number;
  total_lives_earned?: number;
  continues_used?: number;
  last_auto_earn_at?: string | null;
  version?: number;
  last_updated_at?: string;
}

interface UserLivesUpdate {
  user_id?: string;
  subject_id?: string;
  current_lives?: number;
  max_lives?: number;
  total_lives_lost?: number;
  total_lives_earned?: number;
  continues_used?: number;
  last_auto_earn_at?: string | null;
  version?: number;
  last_updated_at?: string;
}

export const getUserLives = async (userId: string, subjectId: string) => {
  const { data, error } = await supabase
    .from('user_lives')
    .select('*')
    .eq('user_id', userId)
    .eq('subject_id', subjectId)
    .single();
  return { data, error };
};

export const upsertUserLives = async (lives: UserLivesInsert | UserLivesUpdate) => {
  const insertData: UserLivesInsert = lives as UserLivesInsert;
  const { data, error } = await supabase
    .from('user_lives')
    .upsert([insertData])
    .select()
    .single();
  return { data, error };
};

export const getLivesConfig = async (subjectId: string) => {
  const { data, error } = await supabase
    .from('lives_configs')
    .select('*')
    .eq('subject_id', subjectId)
    .single();
  return { data, error };
};

// Hints helpers
interface UserHintInsert {
  user_id: string;
  subject_id: string;
  node_id: string;
  tier: number;
  is_unlocked?: boolean;
  unlocked_at?: string | null;
}

interface UserHintUpdate {
  user_id?: string;
  subject_id?: string;
  node_id?: string;
  tier?: number;
  is_unlocked?: boolean;
  unlocked_at?: string | null;
}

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

export const upsertUserHint = async (hint: UserHintInsert | UserHintUpdate) => {
  const insertData: UserHintInsert = hint as UserHintInsert;
  const { data, error } = await supabase
    .from('user_hints')
    .upsert([insertData])
    .select()
    .single();
  return { data, error };
};

// Sessions helpers
interface GameSessionInsert {
  user_id: string;
  subject_id: string;
  session_data: Json;
  progression_state: Json;
  lives_state?: Json | null;
  hints_state?: Json | null;
  current_node_id?: string | null;
  current_node_type?: string | null;
  time_spent_seconds?: number;
  save_reason?: string;
  is_checkpoint?: boolean;
  parent_session_id?: string | null;
  version?: number;
}

interface GameSessionUpdate {
  session_data?: Json;
  progression_state?: Json;
  lives_state?: Json | null;
  hints_state?: Json | null;
  current_node_id?: string | null;
  current_node_type?: string | null;
  time_spent_seconds?: number;
  save_reason?: string;
  is_checkpoint?: boolean;
  parent_session_id?: string | null;
  version?: number;
}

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

export const createGameSession = async (session: GameSessionInsert) => {
  const { data, error } = await supabase
    .from('game_sessions')
    .insert([session])
    .select()
    .single();
  return { data, error };
};

export const updateGameSession = async (id: string, updates: GameSessionUpdate) => {
  const { data, error } = await supabase
    .from('game_sessions')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return { data, error };
};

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