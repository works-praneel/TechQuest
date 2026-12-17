import { subscribeToAllUserData, type SyncStatus, type SyncState } from './supabase-realtime';
import { syncProfile, syncProgression, syncNodeProgress, syncLives, syncHints, syncSessions, syncAchievements } from './supabase-data';

export type { SyncStatus, SyncState };

// Sync configuration
const SYNC_INTERVAL_MS = 15000;
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;
const STORAGE_PREFIX = 'tq_sync_';

interface SyncOptions {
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

class SyncService {
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private status: SyncState = {
    status: 'offline',
    lastSyncedAt: null,
    pendingChanges: 0,
    error: null,
  };
  private options: SyncOptions | null = null;
  private retryCount = 0;
  private isOnline = true;

  constructor() {
    // Listen for online/offline events
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());
  }

  private handleOnline() {
    this.isOnline = true;
    this.updateStatus({ status: 'syncing' });
    this.syncNow();
  }

  private handleOffline() {
    this.isOnline = false;
    this.updateStatus({ status: 'offline', error: 'Device is offline' });
  }

  private updateStatus(partial: Partial<SyncState>) {
    this.status = { ...this.status, ...partial };
    this.options?.onStatusChange?.(this.status);
  }

  getStatus(): SyncState {
    return { ...this.status };
  }

  start(options: SyncOptions) {
    this.options = options;
    this.updateStatus({ status: 'syncing' });
    
    // Initial sync
    this.syncNow();
    
    // Set up interval
    this.syncInterval = setInterval(() => {
      this.syncNow();
    }, SYNC_INTERVAL_MS);

    // Set up realtime subscriptions if subjectId provided
    if (options.subjectId) {
      this.setupRealtimeSubscriptions(options.userId, options.subjectId);
    }
  }

  stop() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    this.updateStatus({ status: 'offline' });
  }

  // ============================================================================
  // Offline-First Persistence Methods
  // ============================================================================

  async saveOffline<T>(key: string, data: T): Promise<void> {
    try {
      const payload: OfflineProgressItem = {
        data,
        version: Date.now(),
        last_updated: new Date().toISOString(),
        synced: false,
      };
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(payload));

      // Track keys
      const keysStr = localStorage.getItem(`${STORAGE_PREFIX}keys`) || '[]';
      const keys: string[] = JSON.parse(keysStr);
      if (!keys.includes(key)) {
        keys.push(key);
        localStorage.setItem(`${STORAGE_PREFIX}keys`, JSON.stringify(keys));
      }

      this.updateStatus({ pendingChanges: this.status.pendingChanges + 1 });
    } catch (e) {
      console.error('Failed to save offline:', e);
    }
  }

  async getPendingChanges(): Promise<Record<string, OfflineProgressItem>> {
    try {
      const keysStr = localStorage.getItem(`${STORAGE_PREFIX}keys`) || '[]';
      const keys: string[] = JSON.parse(keysStr);
      const pending: Record<string, OfflineProgressItem> = {};

      for (const key of keys) {
        const itemStr = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
        if (itemStr) {
          const item: OfflineProgressItem = JSON.parse(itemStr);
          if (!item.synced) {
            pending[key] = item;
          }
        }
      }
      return pending;
    } catch (e) {
      console.error('Failed to get pending changes:', e);
      return {};
    }
  }

  async syncNow(): Promise<boolean> {
    if (!this.options || !this.isOnline) {
      return false;
    }

    this.updateStatus({ status: 'syncing', error: null });
    this.retryCount = 0;

    try {
      const { userId, subjectId } = this.options;
      
      // Sync all data in parallel
      await Promise.all([
        syncProfile(userId),
        subjectId ? syncProgression(userId, subjectId) : Promise.resolve(),
        subjectId ? syncNodeProgress(userId, subjectId) : Promise.resolve(),
        subjectId ? syncLives(userId, subjectId) : Promise.resolve(),
        subjectId ? syncHints(userId, subjectId) : Promise.resolve(),
        subjectId ? syncSessions(userId, subjectId) : Promise.resolve(),
        syncAchievements(userId),
      ]);

      this.updateStatus({
        status: 'synced',
        lastSyncedAt: new Date(),
        pendingChanges: 0,
      });

      return true;
    } catch (error) {
      console.error('Sync failed:', error);
      this.handleSyncError(error as Error);
      return false;
    }
  }

  private async handleSyncError(error: Error) {
    this.retryCount++;
    
    if (this.retryCount >= MAX_RETRIES) {
      this.updateStatus({
        status: 'error',
        error: `Sync failed after ${MAX_RETRIES} attempts: ${error.message}`,
      });
      return;
    }

    this.updateStatus({
      status: 'syncing',
      error: `Retry ${this.retryCount}/${MAX_RETRIES}: ${error.message}`,
    });

    // Exponential backoff
    setTimeout(() => this.syncNow(), RETRY_DELAY_MS * Math.pow(2, this.retryCount - 1));
  }

  private setupRealtimeSubscriptions(userId: string, subjectId: string) {
    subscribeToAllUserData(userId, subjectId, {
      onProgression: (payload) => console.log('Progression changed:', payload),
      onNodeProgress: (payload) => console.log('Node progress changed:', payload),
      onLives: (payload) => console.log('Lives changed:', payload),
      onHints: (payload) => console.log('Hints changed:', payload),
      onAchievements: (payload) => console.log('Achievements changed:', payload),
    });
  }
}

// Export singleton instance
export const syncService = new SyncService();

// React hook for sync status
export const useSyncStatus = () => {
  // This would typically use a Zustand store or context
  // For now, return the service status directly
  return syncService.getStatus();
};

// Initialize sync on auth
export const initializeSync = (userId: string, subjectId?: string) => {
  syncService.start({
    userId,
    subjectId,
    onStatusChange: (status) => {
      console.log('Sync status:', status);
    },
  });
};

// Stop sync on logout
export const stopSync = () => {
  syncService.stop();
};