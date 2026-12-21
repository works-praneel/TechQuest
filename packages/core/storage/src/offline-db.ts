/**
 * TechQuest Offline Database - Core Types
 * ============================================================================
 * IndexedDB-based offline-first persistence layer with versioning and conflict resolution.
 */

// ============================================================================
// Versioned Data Types
// ============================================================================

export interface VersionedData<T> {
  id: string;
  data: T;
  version: number;
  timestamp: number;
  lastModified: string;
  synced: boolean;
  deviceId: string;
  checksum: string;
}

export interface SyncMetadata {
  lastFullSync: number;
  lastIncrementalSync: number;
  pendingChanges: number;
  syncErrors: SyncError[];
  deviceId: string;
}

export interface SyncError {
  id: string;
  table: string;
  recordId: string;
  error: string;
  timestamp: number;
  retries: number;
  resolved: boolean;
}

export interface ConflictRecord<T> {
  id: string;
  table: string;
  localData: VersionedData<T>;
  remoteData: VersionedData<T>;
  detectedAt: number;
  resolved: boolean;
  resolution?: 'local' | 'remote' | 'merged' | 'manual';
  mergedData?: T;
}

export interface PendingOperation {
  id?: number;
  table: string;
  operation: 'create' | 'update' | 'delete';
  recordId: string;
  data: any;
  timestamp: number;
  priority: 'high' | 'normal' | 'low';
  retries: number;
  status: 'pending' | 'syncing' | 'failed' | 'completed';
  error?: string;
}