/**
 * TechQuest Offline Database - Schema Definition
 * ============================================================================
 */

import { openDB, IDBPDatabase } from 'idb';
import type { 
  NodeProgress, 
  UserProgression, 
  Wallet, 
  User, 
  UserLives, 
  UserHint,
  GameSession,
  UserAchievement 
} from '@techquest/shared';
import type { VersionedData, SyncMetadata, ConflictRecord, PendingOperation } from './offline-db';

// ============================================================================
// Database Schema
// ============================================================================

// OfflineDBSchema mirrors DBSchema structure without extending it directly
// to avoid DBSchemaValue index constraint issues
interface OfflineDBSchema {
  users: {
    key: string;
    value: VersionedData<User>;
    indexes: { 'by-synced': boolean; 'by-device': string };
  };
  userProgressions: {
    key: string;
    value: VersionedData<UserProgression>;
    indexes: { 'by-user': string; 'by-subject': string; 'by-synced': boolean };
  };
  nodeProgress: {
    key: string;
    value: VersionedData<NodeProgress>;
    indexes: { 'by-user': string; 'by-subject': string; 'by-node': string; 'by-synced': boolean };
  };
  wallets: {
    key: string;
    value: VersionedData<Wallet>;
    indexes: { 'by-user': string; 'by-subject': string; 'by-synced': boolean };
  };
  lives: {
    key: string;
    value: VersionedData<UserLives>;
    indexes: { 'by-user': string; 'by-subject': string; 'by-synced': boolean };
  };
  hints: {
    key: string;
    value: VersionedData<UserHint>;
    indexes: { 'by-user': string; 'by-subject': string; 'by-node': string; 'by-synced': boolean };
  };
  sessions: {
    key: string;
    value: VersionedData<GameSession>;
    indexes: { 'by-user': string; 'by-subject': string; 'by-synced': boolean };
  };
  achievements: {
    key: string;
    value: VersionedData<UserAchievement>;
    indexes: { 'by-user': string; 'by-synced': boolean };
  };
  syncMetadata: {
    key: string;
    value: SyncMetadata;
  };
  conflicts: {
    key: string;
    value: ConflictRecord<any>;
    indexes: { 'by-table': string; 'by-resolved': boolean };
  };
  pendingOps: {
    key: number;
    value: PendingOperation;
    indexes: { 'by-table': string; 'by-status': string; 'by-priority': number };
  };
}

// ============================================================================
// Database Instance
// ============================================================================

const DB_NAME = 'techquest-offline';
const DB_VERSION = 2;
let dbInstance: IDBPDatabase<OfflineDBSchema> | null = null;

export async function getOfflineDB(): Promise<IDBPDatabase<OfflineDBSchema>> {
  if (dbInstance) return dbInstance;
  
  dbInstance = await openDB<OfflineDBSchema>(DB_NAME, DB_VERSION, {
    upgrade(db, _oldVersion, _newVersion, _transaction) {
      if (_oldVersion < 1) {
        const usersStore = db.createObjectStore('users', { keyPath: 'id' });
        usersStore.createIndex('by-synced', 'synced');
        usersStore.createIndex('by-device', 'deviceId');
        
        const progressionsStore = db.createObjectStore('userProgressions', { keyPath: 'id' });
        progressionsStore.createIndex('by-user', 'data.user_id');
        progressionsStore.createIndex('by-subject', 'data.subject_id');
        progressionsStore.createIndex('by-synced', 'synced');
        
        const nodesStore = db.createObjectStore('nodeProgress', { keyPath: 'id' });
        nodesStore.createIndex('by-user', 'data.user_id');
        nodesStore.createIndex('by-subject', 'data.subject_id');
        nodesStore.createIndex('by-node', 'data.node_id');
        nodesStore.createIndex('by-synced', 'synced');
        
        const walletsStore = db.createObjectStore('wallets', { keyPath: 'id' });
        walletsStore.createIndex('by-user', 'data.user_id');
        walletsStore.createIndex('by-subject', 'data.subject_id');
        walletsStore.createIndex('by-synced', 'synced');
        
        const livesStore = db.createObjectStore('lives', { keyPath: 'id' });
        livesStore.createIndex('by-user', 'data.user_id');
        livesStore.createIndex('by-subject', 'data.subject_id');
        livesStore.createIndex('by-synced', 'synced');
        
        const hintsStore = db.createObjectStore('hints', { keyPath: 'id' });
        hintsStore.createIndex('by-user', 'data.user_id');
        hintsStore.createIndex('by-subject', 'data.subject_id');
        hintsStore.createIndex('by-node', 'data.node_id');
        hintsStore.createIndex('by-synced', 'synced');
        
        const sessionsStore = db.createObjectStore('sessions', { keyPath: 'id' });
        sessionsStore.createIndex('by-user', 'data.user_id');
        sessionsStore.createIndex('by-subject', 'data.subject_id');
        sessionsStore.createIndex('by-synced', 'synced');
        
        const achievementsStore = db.createObjectStore('achievements', { keyPath: 'id' });
        achievementsStore.createIndex('by-user', 'data.user_id');
        achievementsStore.createIndex('by-synced', 'synced');
        
        db.createObjectStore('syncMetadata', { keyPath: 'id' });
        
        const conflictsStore = db.createObjectStore('conflicts', { keyPath: 'id' });
        conflictsStore.createIndex('by-table', 'table');
        conflictsStore.createIndex('by-resolved', 'resolved');
        
        const pendingStore = db.createObjectStore('pendingOps', { keyPath: 'id', autoIncrement: true });
        pendingStore.createIndex('by-table', 'table');
        pendingStore.createIndex('by-status', 'status');
        pendingStore.createIndex('by-priority', 'priority');
      }
    },
  });
  
  return dbInstance;
}

export async function closeOfflineDB(): Promise<void> {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export type { OfflineDBSchema };