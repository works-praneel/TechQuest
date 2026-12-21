/**
 * TechQuest Offline Database - OfflineDB Class Part 2
 * ============================================================================
 */


// Device ID generator
function generateDeviceId(): string {
  const stored = localStorage.getItem("tq_device_id");
  if (stored) return stored;

  const deviceId = `device_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
  localStorage.setItem("tq_device_id", deviceId);
  return deviceId;
}

export const DEVICE_ID = generateDeviceId();

async function computeChecksum(data: any): Promise<string> {
  const str = JSON.stringify(data);
  const encoder = new TextEncoder();
  const buffer = await crypto.subtle.digest("SHA-256", encoder.encode(str));
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}


export class OfflineDB {
  private db: any;
  
  constructor(db: any) {
    this.db = db;
  }
  
  async put<T>(storeName: string, data: T, id: string): Promise<void> {
    const checksum = await computeChecksum(data);
    const now = Date.now();
    const versionedData = {
      id,
      data,
      version: now,
      timestamp: now,
      lastModified: new Date().toISOString(),
      synced: false,
      deviceId: DEVICE_ID,
      checksum,
    };
    
    await this.putRaw(storeName, versionedData);
    await this.queueOperation(storeName, 'update', id, data);
  }
  
  async putRaw(storeName: string, data: any): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.put(data);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  
  async get(storeName: string, id: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result as any);
      request.onerror = () => reject(request.error);
    });
  }
  
  async getAll(storeName: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  
  async delete(storeName: string, id: string): Promise<void> {
    await this.deleteRaw(storeName, id);
    await this.queueOperation(storeName, 'delete', id, null);
  }
  
  async deleteRaw(storeName: string, id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const request = store.delete(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  
  async getByIndex(storeName: string, indexName: string, value: any): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  
  private async queueOperation(
    table: string, 
    operation: 'create' | 'update' | 'delete', 
    recordId: string, 
    data: any,
    priority: 'high' | 'normal' | 'low' = 'normal'
  ): Promise<void> {
    const op = {
      table,
      operation,
      recordId,
      data,
      timestamp: Date.now(),
      priority,
      retries: 0,
      status: 'pending',
    };
    
    await this.putRaw('pendingOps', op);
    await this.incrementPendingChanges();
  }
  
  private async incrementPendingChanges(): Promise<void> {
    const meta = await this.getSyncMetadata();
    meta.pendingChanges++;
    await this.putRaw('syncMetadata', meta);
  }
  
  async decrementPendingChanges(): Promise<void> {
    const meta = await this.getSyncMetadata();
    meta.pendingChanges = Math.max(0, meta.pendingChanges - 1);
    await this.putRaw('syncMetadata', meta);
  }
  
  async getSyncMetadata(): Promise<any> {
    const meta = await this.get('syncMetadata', 'global');
    return meta || {
      id: 'global',
      lastFullSync: 0,
      lastIncrementalSync: 0,
      pendingChanges: 0,
      syncErrors: [],
      deviceId: DEVICE_ID,
    };
  }
  
  async updateSyncMetadata(updates: any): Promise<void> {
    const meta = await this.getSyncMetadata();
    await this.putRaw('syncMetadata', { ...meta, ...updates });
  }
  
  async getPendingOperations(): Promise<any[]> {
    return this.getByIndex('pendingOps', 'by-status', 'pending');
  }
  
  async markOperationSyncing(id: number): Promise<void> {
    const op = await this.get('pendingOps', id.toString());
    if (op) {
      op.status = 'syncing';
      await this.putRaw('pendingOps', op);
    }
  }
  
  async markOperationCompleted(id: number): Promise<void> {
    const op = await this.get('pendingOps', id.toString());
    if (op) {
      op.status = 'completed';
      await this.putRaw('pendingOps', op);
      await this.decrementPendingChanges();
    }
  }
  
  async markOperationFailed(id: number, error: string): Promise<void> {
    const op = await this.get('pendingOps', id.toString());
    if (op) {
      op.status = 'failed';
      op.error = error;
      op.retries++;
      await this.putRaw('pendingOps', op);
    }
  }
}

export async function createOfflineDB(): Promise<OfflineDB> {
  const db = null;
  return new OfflineDB(db);
}

