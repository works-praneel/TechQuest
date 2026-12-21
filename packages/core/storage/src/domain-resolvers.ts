/**
 * TechQuest Conflict Resolution Engine - Domain-Specific Resolvers Part 1
 * ============================================================================
 */

import { ConflictResolver } from './conflict-resolver';
import type { ResolutionResult } from './conflict-resolution';
import type { VersionedData } from './offline-db';
import type { NodeProgress, UserProgression, Wallet, UserLives, UserHint } from '@techquest/shared';

// ============================================================================
// Domain-Specific Resolvers
// ============================================================================

// NodeProgress Resolver - Preserves completion status, merges scores
export const createNodeProgressResolver = () => new ConflictResolver<NodeProgress>('merge', [
  {
    fields: ['status', 'mastery_level'] as (keyof NodeProgress)[],
    merge: (local, remote) => {
      const statusOrder = ['locked', 'available', 'completed', 'mastered'];
      const localIdx = statusOrder.indexOf(local.status);
      const remoteIdx = statusOrder.indexOf(remote.status);
      const status = localIdx >= remoteIdx ? local.status : remote.status;
      
      const masteryOrder = ['none', 'basic', 'proficient', 'mastered'];
      const localMasteryIdx = masteryOrder.indexOf(String(local.mastery_level));
      const remoteMasteryIdx = masteryOrder.indexOf(String(remote.mastery_level));
      const mastery = localMasteryIdx >= remoteMasteryIdx ? local.mastery_level : remote.mastery_level;
      
      return { status, mastery };
    },
    priority: 10,
  },
  {
    fields: ['best_score', 'attempts', 'time_spent_seconds'] as (keyof NodeProgress)[],
    merge: (local, remote) => ({
      best_score: Math.max(local.best_score, remote.best_score),
      attempts: local.attempts + remote.attempts,
      time_spent_seconds: local.time_spent_seconds + remote.time_spent_seconds,
    }),
    priority: 5,
  },
]);

// UserProgression Resolver - Preserves highest XP/level, merges wallet
export const createUserProgressionResolver = () => new ConflictResolver<UserProgression>('merge', [
  {
    fields: ['total_xp', 'current_level'] as (keyof UserProgression)[],
    merge: (local, remote) => ({
      total_xp: Math.max(local.total_xp, remote.total_xp),
      current_level: Math.max(local.current_level, remote.current_level),
    }),
    priority: 10,
  },
  {
    fields: ['wallet'] as (keyof UserProgression)[],
    merge: (local, remote) => {
      const mergeWallet = (l: Wallet, r: Wallet): Wallet => ({
        xp: Math.max(l.xp, r.xp),
        hint_tokens: Math.max(l.hint_tokens, r.hint_tokens),
        continue_tokens: Math.max(l.continue_tokens, r.continue_tokens),
        skill_points: Math.max(l.skill_points, r.skill_points),
      });
      return { wallet: mergeWallet(local.wallet, remote.wallet) };
    },
    priority: 10,
  },
  {
    fields: ['streak_days'] as (keyof UserProgression)[],
    merge: (local, remote) => ({
      streak_days: Math.max(local.streak_days, remote.streak_days),
    }),
    priority: 5,
  },
]);

// Wallet Resolver - Preserves max values
export const createWalletResolver = () => new ConflictResolver<Wallet>('merge', [
  {
    fields: ['xp', 'hint_tokens', 'continue_tokens', 'skill_points'] as (keyof Wallet)[],
    merge: (local, remote) => ({
      xp: Math.max(local.xp, remote.xp),
      hint_tokens: Math.max(local.hint_tokens, remote.hint_tokens),
      continue_tokens: Math.max(local.continue_tokens, remote.continue_tokens),
      skill_points: Math.max(local.skill_points, remote.skill_points),
    }),
    priority: 10,
  },
]);

// Lives Resolver - Preserves max lives
export const createLivesResolver = () => new ConflictResolver<UserLives>('merge', [
  {
    fields: ['current_lives', 'max_lives'] as (keyof UserLives)[],
    merge: (local, remote) => ({
      current_lives: Math.max(local.current_lives, remote.current_lives),
      max_lives: Math.max(local.max_lives, remote.max_lives),
    }),
    priority: 10,
  },
]);

// Hints Resolver - Preserves unlocked state
export const createHintsResolver = () => new ConflictResolver<UserHint>('merge', [
  {
    fields: ['is_unlocked', 'unlocked_at'] as (keyof UserHint)[],
    merge: (local, remote) => ({
      is_unlocked: local.is_unlocked || remote.is_unlocked,
      unlocked_at: local.unlocked_at || remote.unlocked_at,
    }),
    priority: 10,
  },
]);

// Conflict Resolution Service type and factory
export type ConflictResolutionService = {
  resolve: (local: VersionedData<any>, remote: VersionedData<any>) => Promise<ResolutionResult<any>>;
};

export const createConflictResolutionService = (): ConflictResolutionService => {
  const resolver = new ConflictResolver<object>('merge');
  return {
    resolve: async (local, remote) => resolver.resolve(local, remote),
  };
};