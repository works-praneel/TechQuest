import { supabase } from './supabase';
import type { Json } from '@techquest/shared';

// Profile helpers - using explicit types to avoid Database type issues
export type ProfileRow = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  preferences: Json;
  auth_provider: string;
  mfa_enabled: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ProfileInsert = {
  id: string;
  username: string;
  display_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  preferences?: Json;
  auth_provider: string;
  mfa_enabled: boolean;
  last_login_at?: string | null;
};

export type ProfileUpdate = {
  id?: string;
  username?: string;
  display_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  preferences?: Json;
  auth_provider?: string;
  mfa_enabled?: boolean;
  last_login_at?: string | null;
};

export const getProfile = async (userId: string) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return { data, error };
};

export const upsertProfile = async (profile: ProfileInsert | ProfileUpdate) => {
  const insertData: ProfileInsert = profile as ProfileInsert;
  const { data, error } = await supabase
    .from('profiles')
    .upsert([insertData])
    .select()
    .single();
  return { data, error };
};

// Subject helpers
export type SubjectRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  color_gradient: string | null;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimated_hours: number | null;
  nodes_count: number;
  is_published: boolean;
  version: number;
  created_at: string;
  updated_at: string;
};

export const getSubjects = async () => {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: true });
  return { data, error };
};

export const getSubject = async (slug: string) => {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single();
  return { data, error };
};

export const getSkillNodes = async (subjectId: string) => {
  const { data, error } = await supabase
    .from('skill_nodes')
    .select('*')
    .eq('subject_id', subjectId)
    .eq('is_published', true)
    .order('position_y', { ascending: true });
  return { data, error };
};

// Progression helpers
export type UserProgressionRow = {
  id: string;
  user_id: string;
  subject_id: string;
  wallet: Json;
  total_xp: number;
  current_level: number;
  streak_days: number;
  last_streak_at: string | null;
  version: number;
  last_active_at: string;
  created_at: string;
  updated_at: string;
};

export type UserProgressionInsert = {
  user_id: string;
  subject_id: string;
  wallet: Json;
  total_xp?: number;
  current_level?: number;
  streak_days?: number;
  last_streak_at?: string | null;
  version?: number;
  last_active_at?: string;
};

export type UserProgressionUpdate = {
  user_id?: string;
  subject_id?: string;
  wallet?: Json;
  total_xp?: number;
  current_level?: number;
  streak_days?: number;
  last_streak_at?: string | null;
  version?: number;
  last_active_at?: string;
};

export const getUserProgression = async (userId: string, subjectId: string) => {
  const { data, error } = await supabase
    .from('user_progressions')
    .select('*')
    .eq('user_id', userId)
    .eq('subject_id', subjectId)
    .single();
  return { data, error };
};

// NOTE: Direct wallet/progression writes are disabled (Phase 1). Use the
// validated complete_node / save_node_progress RPCs in ./supabase-rpc instead.

export type NodeProgressRow = {
  id: string;
  user_id: string;
  subject_id: string;
  node_id: string;
  status: string;
  attempts: number;
  best_score: number;
  lives_lost: number;
  hints_used: number;
  time_spent_seconds: number;
  completed_at: string | null;
  mastery_level: string;
  version: number;
  last_active_at: string;
  created_at: string;
  updated_at: string;
};

export type NodeProgressInsert = {
  user_id: string;
  subject_id: string;
  node_id: string;
  status?: string;
  attempts?: number;
  best_score?: number;
  lives_lost?: number;
  hints_used?: number;
  time_spent_seconds?: number;
  completed_at?: string | null;
  mastery_level?: string;
  version?: number;
  last_active_at?: string;
};

export type NodeProgressUpdate = {
  user_id?: string;
  subject_id?: string;
  node_id?: string;
  status?: string;
  attempts?: number;
  best_score?: number;
  lives_lost?: number;
  hints_used?: number;
  time_spent_seconds?: number;
  completed_at?: string | null;
  mastery_level?: string;
  version?: number;
  last_active_at?: string;
};

export const getNodeProgress = async (userId: string, subjectId: string) => {
  const { data, error } = await supabase
    .from('node_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('subject_id', subjectId);
  return { data, error };
};

// NOTE: Direct node_progress writes are disabled (Phase 1). Use the validated
// save_node_progress RPC in ./supabase-rpc instead.
// Re-export helpers from supabase-data2
export * from './supabase-data2';

// NOTE: The old direct-write sync module was removed in Phase 1. It wrote
// wallets/lives/hints/sessions directly from the client. Use ./supabase-rpc
// (complete_node, spend_hint, restore_lives, consume_lives, save_game_session)
// for all server-validated writes.