import { supabase } from './supabase';
import type { Json } from '@techquest/shared';

export interface CompleteNodeParams {
  subjectId: string;
  nodeId: string;
  score: number;
  timeSpentSeconds?: number;
  hintsUsed?: number;
  livesLost?: number;
}

export interface SpendHintParams {
  subjectId: string;
  nodeId: string;
  tier: number;
}

export async function completeNode(params: CompleteNodeParams) {
  const { data, error } = await supabase.rpc('complete_node', {
    p_subject_id: params.subjectId,
    p_node_id: params.nodeId,
    p_score: params.score,
    p_time_spent_seconds: params.timeSpentSeconds ?? 0,
    p_hints_used: params.hintsUsed ?? 0,
    p_lives_lost: params.livesLost ?? 0,
  });

  if (error) throw error;
  return data;
}

export async function spendHint(params: SpendHintParams) {
  const { data, error } = await supabase.rpc('spend_hint', {
    p_subject_id: params.subjectId,
    p_node_id: params.nodeId,
    p_tier: params.tier,
  });

  if (error) throw error;
  return data;
}

export async function consumeLives(subjectId: string, amount: number) {
  const { data, error } = await supabase.rpc('consume_lives', {
    p_subject_id: subjectId,
    p_amount: amount,
  });

  if (error) throw error;
  return data;
}

export async function restoreLives(subjectId: string) {
  const { data, error } = await supabase.rpc('restore_lives', {
    p_subject_id: subjectId,
  });

  if (error) throw error;
  return data;
}

export interface SaveGameSessionParams {
  sessionId?: string | null;
  subjectId: string;
  sessionData: Json;
  progressionState: Json;
  livesState?: Json | null;
  hintsState?: Json | null;
  currentNodeId?: string | null;
  timeSpentSeconds?: number;
}

export async function saveGameSession(params: SaveGameSessionParams) {
  const { data, error } = await supabase.rpc('save_game_session', {
    p_session_id: params.sessionId ?? null,
    p_subject_id: params.subjectId,
    p_session_data: params.sessionData,
    p_progression_state: params.progressionState,
    p_lives_state: params.livesState ?? null,
    p_hints_state: params.hintsState ?? null,
    p_current_node_id: params.currentNodeId ?? null,
    p_time_spent_seconds: params.timeSpentSeconds ?? 0,
  });

  if (error) throw error;
  return data;
}

export async function saveNodeProgress(
  subjectId: string,
  progress: Array<Record<string, unknown>>
) {
  const { data, error } = await supabase.rpc('save_node_progress', {
    p_subject_id: subjectId,
    p_progress: progress,
  });

  if (error) throw error;
  return data;
}

export async function adminHasAccess(): Promise<boolean> {
  const { data, error } = await supabase.rpc('admin_has_access');

  // Fail closed.
  if (error) return false;
  return data === true;
}