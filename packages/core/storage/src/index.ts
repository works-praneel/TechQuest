/**
 * TechQuest Offline Storage Package
 * ============================================================================
 * Main entry point for the offline-first storage and sync system.
 */

// Database & Operations
export { getOfflineDB, closeOfflineDB } from "./db-schema";
export type { OfflineDBSchema } from "./db-schema";
export { createOfflineDB } from "./operations";

// Core Types
export * from "./offline-db";

// Sync Engine
export { SyncEngine } from "./sync-engine";

// Conflict Resolution
export { ConflictResolver } from "./conflict-resolver";
export {
  createNodeProgressResolver,
  createUserProgressionResolver,
  createWalletResolver,
  createLivesResolver,
  createHintsResolver,
  createConflictResolutionService,
  type ConflictResolutionService
} from "./domain-resolvers";
export * from "./conflict-resolution";

// Constants
export { DEVICE_ID } from "./operations";

