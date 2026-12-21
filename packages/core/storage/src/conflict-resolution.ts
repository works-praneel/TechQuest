/**
 * TechQuest Conflict Resolution Engine - Core Types
 * ============================================================================
 */

// ============================================================================
// Conflict Resolution Strategies
// ============================================================================

export type ResolutionStrategy = 
  | 'last-write-wins'
  | 'local-wins'
  | 'remote-wins'
  | 'merge'
  | 'manual';

export interface ResolutionResult<T> {
  resolved: boolean;
  strategy: ResolutionStrategy;
  data: T;
  conflicts?: ConflictDetail[];
}

export interface ConflictDetail {
  field: string;
  localValue: any;
  remoteValue: any;
  resolvedValue: any;
  strategy: ResolutionStrategy;
}

export interface MergeRule<T> {
  fields: (keyof T)[];
  merge: (local: T, remote: T) => Partial<T> & { conflicts?: ConflictDetail[] };
  priority: number;
}