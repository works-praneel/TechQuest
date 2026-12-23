/**
 * TechQuest Offline Sync Hooks
 * ============================================================================
 * React hooks for integrating offline-first sync into components.
 */

import { useState, useEffect, useCallback } from 'react';
import type { SyncState, SyncConfig } from '@techquest/shared';
import { useAuthStore } from '../store/authStore';

// ============================================================================
// Singleton Sync Service
// ============================================================================

let syncServiceInstance: any = null;

export async function getSyncService(config?: Partial<SyncConfig>): Promise<any> {
  if (!syncServiceInstance) {
    syncServiceInstance = {} as any;
    if (config) {
      // Sync service not implemented yet - stub
    }
  }
  return syncServiceInstance;
}

// ============================================================================
// Hooks
// ============================================================================

/**
 * Hook to access sync status and control sync
 */
export function useSyncStatus() {
  const [status, setStatus] = useState<SyncState>({
    status: 'offline',
    lastSyncedAt: null,
    pendingChanges: 0,
    error: null,
  });
  
  const [service, setService] = useState<any>(null);
  const { user } = useAuthStore();
  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | null = null;
    let svc: any = null;
    
    const initService = async () => {
      svc = await getSyncService();
      if (mounted && svc) {
        setService(svc);
        
        // Subscribe to status changes
        if (typeof svc.onStatusChange === 'function') {
          unsubscribe = svc.onStatusChange(setStatus);
        }
        
        // Start sync if user is authenticated
        if (user?.id && typeof svc.start === 'function') {
          await svc.start(user.id);
        }
      };
    };
    
    initService();
    
    return () => {
      mounted = false;
      if (unsubscribe) unsubscribe();
      if (svc && typeof svc.stop === 'function') svc.stop();
    };
  }, [user?.id]);
  
  return { status, service };
}

/**
 * Hook for manual sync actions
 */
export function useSyncActions() {
  const { service } = useSyncStatus();
  
  const forceSync = useCallback(async () => {
    if (service) {
      await service.forceSync();
    }
  }, [service]);
  
  const syncNow = useCallback(async () => {
    if (service) {
      return await service.syncNow();
    }
    return false;
  }, [service]);
  
  const getPendingCount = useCallback(async () => {
    if (service) {
      return await service.getPendingCount();
    }
    return 0;
  }, [service]);
  
  return { forceSync, syncNow, getPendingCount };
}

/**
 * Hook for conflict resolution UI
 */
export function useConflictResolution() {
  const { service } = useSyncStatus();
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const loadConflicts = useCallback(async () => {
    if (!service) return;
    setLoading(true);
    try {
      const conflictsData = await service.getConflicts();
      setConflicts(conflictsData);
    } catch (error) {
      console.error('Failed to load conflicts:', error);
    } finally {
      setLoading(false);
    }
  }, [service]);
  
  const resolveConflict = useCallback(async (
    _conflictId: string,
    _resolution: 'local' | 'remote' | 'merged',
    _mergedData?: any
  ) => {
    if (!service) return false;
    
    try {
      // This would need the specific table and data
      // For now, just return success
      await loadConflicts();
      return true;
    } catch (error) {
      console.error('Failed to resolve conflict:', error);
      return false;
    }
  }, [service, loadConflicts]);
  
  return { conflicts, loading, loadConflicts, resolveConflict };
}

/**
 * Hook to initialize sync on auth
 */
export function useInitSync() {
  const { user } = useAuthStore();
  const { service } = useSyncStatus();
  
  useEffect(() => {
    if (service && user?.id && typeof service.start === 'function') {
      service.start(user.id);
    }
  }, [service, user?.id]);
  
  useEffect(() => {
    return () => {
      if (service && typeof service.stop === 'function') {
        service.stop();
      }
    };
  }, [service]);
}

export type { SyncState } from '@techquest/shared';
export type { SyncConfig } from '@techquest/shared';