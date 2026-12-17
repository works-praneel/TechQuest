export interface SyncPayload<T> {
  data: T;
  version: number;
  last_updated: string;
}

export interface SyncResult {
  success: boolean;
  error?: string;
  conflicted: boolean;
}

export interface ISyncService {
  sync: <T>(key: string, localData: SyncPayload<T>) => Promise<SyncResult>;
  queueUpdate: <T>(key: string, data: T) => void;
  getPendingChanges: () => Record<string, any>;
}