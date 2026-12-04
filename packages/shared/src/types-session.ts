// Shared TypeScript types for TechQuest - Part 3: Session & Sync
import { z } from 'zod';
import { CurrencyType } from './types';

// ============================================================================
// Session Types
// ============================================================================

export enum SaveReason {
  AutoSave = 'auto_save',
  ManualSave = 'manual_save',
  NodeComplete = 'node_complete',
  LevelUp = 'level_up',
  GameOver = 'game_over',
  AppBackground = 'app_background',
  AppClose = 'app_close',
}

export interface AutoSaveConfig {
  enabled: boolean;
  interval_seconds: number;
  save_on_node_complete: boolean;
  save_on_level_up: boolean;
  save_on_game_over: boolean;
  save_on_background: boolean;
  max_save_slots: number;
  keep_save_history: boolean;
}

export interface GameSession {
  id: string;
  user_id: string;
  subject_id: string;
  created_at: string;
  updated_at: string;
  version: number;
  progression_state: string;
  lives_state: string;
  hints_state: string;
  current_node_id: string | null;
  total_time_seconds: number;
  is_active: boolean;
  last_save_reason: SaveReason;
}

// ============================================================================
// Sync Types
// ============================================================================

export interface SyncMetadata {
  entity_id: string;
  entity_type: string;
  last_modified: string;
  version: number;
  device_id: string;
  conflict_resolution: 'server_wins' | 'client_wins' | 'merge' | 'manual';
}

export interface SyncConflict {
  entity_id: string;
  entity_type: string;
  local_version: number;
  remote_version: number;
  local_data: unknown;
  remote_data: unknown;
  resolved_data?: unknown;
  resolution_strategy?: 'server_wins' | 'client_wins' | 'merge' | 'manual';
}