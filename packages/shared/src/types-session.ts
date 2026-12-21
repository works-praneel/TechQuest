// Shared TypeScript types for TechQuest - Part 3: Session & Sync
// ============================================================================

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

// ============================================================================
// Sync Service Types
// ============================================================================

export interface SyncConfig {
  userId: string;
  subjectId?: string;
  onStatusChange?: (status: SyncState) => void;
  onConflict?: (local: any, remote: any) => Promise<any>;
}

export interface SyncOptions {
  userId: string;
  subjectId?: string;
  onStatusChange?: (status: SyncState) => void;
  onConflict?: (local: any, remote: any) => Promise<any>;
}

export interface OfflineProgressItem {
  data: any;
  version: number;
  last_updated: string;
  synced: boolean;
}

export interface SyncState {
  status: 'offline' | 'syncing' | 'synced' | 'conflict' | 'error';
  lastSyncedAt: Date | null;
  pendingChanges: number;
  error: string | null;
}