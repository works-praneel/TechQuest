import { supabase } from './supabase';
import { RealtimeChannel } from '@supabase/supabase-js';

// Sync status types
export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'conflict' | 'error';

export interface SyncState {
  status: SyncStatus;
  lastSyncedAt: Date | null;
  pendingChanges: number;
  error: string | null;
}

// Default sync state
export const defaultSyncState: SyncState = {
  status: 'offline',
  lastSyncedAt: null,
  pendingChanges: 0,
  error: null,
};

// Type for postgres_changes payload
interface PostgresChangePayload {
  schema: string;
  table: string;
  commit_timestamp: string;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new: Record<string, unknown> | null;
  old: Record<string, unknown> | null;
}

// Realtime subscriptions
export const subscribeToProgression = (userId: string, subjectId: string, callback: (payload: PostgresChangePayload) => void) => {
  return supabase
    .channel(`progression:${userId}:${subjectId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_progressions',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToNodeProgress = (userId: string, subjectId: string, callback: (payload: PostgresChangePayload) => void) => {
  return supabase
    .channel(`node_progress:${userId}:${subjectId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'node_progress',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToLives = (userId: string, subjectId: string, callback: (payload: PostgresChangePayload) => void) => {
  return supabase
    .channel(`lives:${userId}:${subjectId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_lives',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToHints = (userId: string, subjectId: string, callback: (payload: PostgresChangePayload) => void) => {
  return supabase
    .channel(`hints:${userId}:${subjectId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_hints',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToAchievements = (userId: string, callback: (payload: PostgresChangePayload) => void) => {
  return supabase
    .channel(`achievements:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_achievements',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

// Unsubscribe from all channels
export const unsubscribeAll = () => {
  supabase.removeAllChannels();
};

// Helper to create a combined subscription for all user data
export const subscribeToAllUserData = (userId: string, subjectId: string, callbacks: {
  onProgression?: (payload: PostgresChangePayload) => void;
  onNodeProgress?: (payload: PostgresChangePayload) => void;
  onLives?: (payload: PostgresChangePayload) => void;
  onHints?: (payload: PostgresChangePayload) => void;
  onAchievements?: (payload: PostgresChangePayload) => void;
}) => {
  const channels: RealtimeChannel[] = [];

  if (callbacks.onProgression) {
    channels.push(subscribeToProgression(userId, subjectId, callbacks.onProgression));
  }
  if (callbacks.onNodeProgress) {
    channels.push(subscribeToNodeProgress(userId, subjectId, callbacks.onNodeProgress));
  }
  if (callbacks.onLives) {
    channels.push(subscribeToLives(userId, subjectId, callbacks.onLives));
  }
  if (callbacks.onHints) {
    channels.push(subscribeToHints(userId, subjectId, callbacks.onHints));
  }
  if (callbacks.onAchievements) {
    channels.push(subscribeToAchievements(userId, callbacks.onAchievements));
  }

  return {
    unsubscribe: () => {
      channels.forEach(channel => channel.unsubscribe());
    },
  };
};