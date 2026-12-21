/**
 * TechQuest Offline Database - Core Operations
 * ============================================================================
 */

import { getOfflineDB, type OfflineDBSchema } from "./db-schema";
import type { IDBPDatabase } from 'idb';
import type {
  VersionedData,
  SyncMetadata,
  ConflictRecord,
  PendingOperation,
} from "./offline-db";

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
  private db: IDBPDatabase<OfflineDBSchema>;

  constructor(db: IDBPDatabase<OfflineDBSchema>) {
    this.db = db;
  }

  async get<T>(storeName: keyof OfflineDBSchema, id: string): Promise<VersionedData<T> | undefined> {
    return this.db.get(storeName, id) as Promise<VersionedData<T> | undefined>;
  }

  async getAll<T>(storeName: keyof OfflineDBSchema): Promise<VersionedData<T>[]> {
    return this.db.getAll(storeName) as Promise<VersionedData<T>[]>;
  }

  async delete(storeName: keyof OfflineDBSchema, id: string): Promise<void> {
    await this.db.delete(storeName, id);
    await this.queueOperation(storeName, "delete", String(id), null);
  }

  async getByIndex<T>(storeName: keyof OfflineDBSchema, indexName: string, value: any): Promise<VersionedData<T>[]> {
    return this.db.getAllFromIndex(storeName, indexName, value) as Promise<VersionedData<T>[]>;
  }

  private async queueOperation(
    table: string,
    operation: "create" | "update" | "delete",
    recordId: string,
    data: any,
    priority: "high" | "normal" | "low" = "normal"
  ): Promise<void> {
    const op: PendingOperation = {
      table,
      operation,
      recordId,
      data,
      timestamp: Date.now(),
      priority,
      retries: 0,
      status: "pending",
    };

    await this.db.add("pendingOps", op);
    await this.incrementPendingChanges();
  }

  private async incrementPendingChanges(): Promise<void> {
    const meta = (await this.db.get("syncMetadata", "global")) || {
      id: "global",
      lastFullSync: 0,
      lastIncrementalSync: 0,
      pendingChanges: 0,
      syncErrors: [],
      deviceId: DEVICE_ID,
    };

    meta.pendingChanges++;
    await this.db.put("syncMetadata", meta);
  }

  async decrementPendingChanges(): Promise<void> {
    const meta = await this.db.get("syncMetadata", "global");
    if (meta) {
      meta.pendingChanges = Math.max(0, meta.pendingChanges - 1);
      await this.db.put("syncMetadata", meta);
    }
  }

  async getSyncMetadata(): Promise<SyncMetadata> {
    return (
      (await this.db.get("syncMetadata", "global")) || {
        id: "global",
        lastFullSync: 0,
        lastIncrementalSync: 0,
        pendingChanges: 0,
        syncErrors: [],
        deviceId: DEVICE_ID,
      }
    );
  }

  async updateSyncMetadata(updates: Partial<SyncMetadata>): Promise<void> {
    const meta = await this.getSyncMetadata();
    await this.db.put("syncMetadata", { ...meta, ...updates });
  }

  async createConflict<T>(table: string, localData: VersionedData<T>, remoteData: VersionedData<T>): Promise<void> {
    const conflict: ConflictRecord<T> = {
      id: `${table}_${localData.id}_${Date.now()}`,
      table,
      localData,
      remoteData,
      detectedAt: Date.now(),
      resolved: false,
    };

    await this.db.put("conflicts", conflict as any);
  }

  async getConflicts(): Promise<ConflictRecord<any>[]> {
    return this.db.getAllFromIndex("conflicts", "by-resolved", false as any);
  }

  async resolveConflict<T>(conflictId: string, resolution: "local" | "remote" | "merged", mergedData?: T): Promise<void> {
    const conflict = await this.db.get("conflicts", conflictId);
    if (conflict) {
      conflict.resolved = true;
      conflict.resolution = resolution;
      if (mergedData) conflict.mergedData = mergedData;
      await this.db.put("conflicts", conflict as any);
    }
  }

  async getPendingOperations(): Promise<PendingOperation[]> {
    return this.db.getAllFromIndex("pendingOps", "by-status", "pending");
  }

  async getFailedOperations(): Promise<PendingOperation[]> {
    return this.db.getAllFromIndex("pendingOps", "by-status", "failed");
  }

  async markOperationSyncing(id: number): Promise<void> {
    const op = await this.db.get("pendingOps", id);
    if (op) {
      op.status = "syncing";
      await this.db.put("pendingOps", op);
    }
  }

  async markOperationCompleted(id: number): Promise<void> {
    const op = await this.db.get("pendingOps", id);
    if (op) {
      op.status = "completed";
      await this.db.put("pendingOps", op);
      await this.decrementPendingChanges();
    }
  }

  async markOperationFailed(id: number, error: string): Promise<void> {
    const op = await this.db.get("pendingOps", id);
    if (op) {
      op.status = "failed";
      op.error = error;
      op.retries++;
      await this.db.put("pendingOps", op);
    }
  }

  async putBatch<T>(storeName: keyof OfflineDBSchema, items: Array<{ id: string; data: T }>): Promise<void> {
    const tx = this.db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);

    for (const item of items) {
      const checksum = await computeChecksum(item.data);
      const now = Date.now();
      const versionedData: VersionedData<T> = {
        id: item.id,
        data: item.data,
        version: now,
        timestamp: now,
        lastModified: new Date().toISOString(),
        synced: false,
        deviceId: DEVICE_ID,
        checksum,
      };
      await store.put(versionedData as any);
      await this.queueOperation(storeName, "update", item.id, item.data);
    }

    await tx.done;
  }

  async put<T>(storeName: keyof OfflineDBSchema, data: T, id: string): Promise<void> {
    const checksum = await computeChecksum(data);
    const now = Date.now();
    const versionedData: VersionedData<T> = {
      id,
      data,
      version: now,
      timestamp: now,
      lastModified: new Date().toISOString(),
      synced: false,
      deviceId: DEVICE_ID,
      checksum,
    };

    await this.db.put(storeName, versionedData as any);
    await this.queueOperation(storeName, "update", id, data);
  }
}

export async function createOfflineDB(): Promise<OfflineDB> {
  const db = await getOfflineDB();
  return new OfflineDB(db);
}

