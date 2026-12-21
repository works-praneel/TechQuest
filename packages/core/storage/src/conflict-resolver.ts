/**
 * TechQuest Conflict Resolution Engine - Resolver Classes
 * ============================================================================
 */

import { 
  ResolutionStrategy, 
  ResolutionResult, 
  ConflictDetail, 
  MergeRule 
} from './conflict-resolution';
import type { VersionedData } from './offline-db';

// ============================================================================
// Generic Conflict Resolver
// ============================================================================

export class ConflictResolver<T extends object> {
  private strategy: ResolutionStrategy;
  private mergeRules: MergeRule<T>[];
  
  constructor(strategy: ResolutionStrategy = 'last-write-wins', mergeRules: MergeRule<T>[] = []) {
    this.strategy = strategy;
    this.mergeRules = mergeRules;
  }
  
  setStrategy(strategy: ResolutionStrategy): void {
    this.strategy = strategy;
  }
  
  addMergeRule(rule: MergeRule<T>): void {
    this.mergeRules.push(rule);
  }
  
  async resolve(
    local: VersionedData<T>,
    remote: VersionedData<T>
  ): Promise<ResolutionResult<T>> {
    switch (this.strategy) {
      case 'last-write-wins':
        return this.lastWriteWins(local, remote);
      case 'local-wins':
        return this.localWins(local, remote);
      case 'remote-wins':
        return this.remoteWins(local, remote);
      case 'merge':
        return this.merge(local, remote);
      case 'manual':
        return this.manual(local, remote);
      default:
        return this.lastWriteWins(local, remote);
    }
  }
  
  private lastWriteWins(local: VersionedData<T>, remote: VersionedData<T>): ResolutionResult<T> {
    const winner = local.timestamp >= remote.timestamp ? local : remote;
    return {
      resolved: true,
      strategy: 'last-write-wins',
      data: winner.data,
      conflicts: this.detectConflicts(local.data, remote.data),
    };
  }
  
  private localWins(local: VersionedData<T>, remote: VersionedData<T>): ResolutionResult<T> {
    return {
      resolved: true,
      strategy: 'local-wins',
      data: local.data,
      conflicts: this.detectConflicts(local.data, remote.data),
    };
  }
  
  private remoteWins(local: VersionedData<T>, remote: VersionedData<T>): ResolutionResult<T> {
    return {
      resolved: true,
      strategy: 'remote-wins',
      data: remote.data,
      conflicts: this.detectConflicts(local.data, remote.data),
    };
  }
  
  private async merge(local: VersionedData<T>, remote: VersionedData<T>): Promise<ResolutionResult<T>> {
    const merged = { ...local.data, ...remote.data } as T;
    const conflicts: ConflictDetail[] = [];
    
    // Apply custom merge rules
    for (const rule of this.mergeRules) {
      const result = rule.merge(local.data, remote.data);
      Object.assign(merged, result);
      conflicts.push(...result.conflicts || []);
    }
    
    // For fields not covered by rules, use last-write-wins
    const allKeys = new Set([...Object.keys(local.data), ...Object.keys(remote.data)]);
    for (const key of allKeys) {
      if (key in merged) continue;
      const localVal = (local.data as any)[key];
      const remoteVal = (remote.data as any)[key];
      if (localVal !== remoteVal) {
        const winner = local.timestamp >= remote.timestamp ? localVal : remoteVal;
        (merged as any)[key] = winner;
        conflicts.push({
          field: key,
          localValue: localVal,
          remoteValue: remoteVal,
          resolvedValue: winner,
          strategy: 'last-write-wins',
        });
      }
    }
    
    return {
      resolved: true,
      strategy: 'merge',
      data: merged,
      conflicts,
    };
  }
  
  private manual(local: VersionedData<T>, remote: VersionedData<T>): ResolutionResult<T> {
    return {
      resolved: false,
      strategy: 'manual',
      data: local.data,
      conflicts: this.detectConflicts(local.data, remote.data),
    };
  }
  
  private detectConflicts(local: T, remote: T): ConflictDetail[] {
    const conflicts: ConflictDetail[] = [];
    const allKeys = new Set([...Object.keys(local), ...Object.keys(remote)]);
    
    for (const key of allKeys) {
      const localVal = (local as any)[key];
      const remoteVal = (remote as any)[key];
      
      if (localVal !== remoteVal) {
        conflicts.push({
          field: key,
          localValue: localVal,
          remoteValue: remoteVal,
          resolvedValue: undefined,
          strategy: 'manual',
        });
      }
    }
    
    return conflicts;
  }
}