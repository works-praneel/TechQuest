// Shared TypeScript types for TechQuest - Part 2: Lives & Hints
import { z } from 'zod';
import { CurrencyType } from './types';

// ============================================================================
// Lives Types
// ============================================================================

export interface LivesConfig {
  initial_lives: number;
  max_lives: number;
  earn_on_level_up: number;
  earn_on_perfect_score: number;
  lose_on_wrong_answer: number;
  lose_on_hint_tier2: number;
  lose_on_hint_tier3: number;
  continue_token_cost: number;
}

export interface LivesState {
  current_lives: number;
  max_lives: number;
  config: LivesConfig;
  total_lives_lost: number;
  total_lives_earned: number;
  continues_used: number;
  last_updated: string;
}

// ============================================================================
// Hints Types
// ============================================================================

export enum HintTier {
  Free = 1,
  Guided = 2,
  Solution = 3,
}

export enum HintTrigger {
  Manual = 'manual',
  AutoAfterFailures = 'auto_after_failures',
  TimeBased = 'time_based',
}

export interface Hint {
  id: string;
  node_id: string;
  tier: HintTier;
  title: string;
  content: string;
  trigger: HintTrigger;
  unlock_condition?: string;
  auto_unlock_after_failures?: number;
}

export interface NodeHints {
  node_id: string;
  hints: Hint[];
}

export interface HintState {
  node_id: string;
  unlocked_tiers: HintTier[];
  used_tiers: HintTier[];
  failure_count: number;
  time_spent_seconds: number;
  last_updated: string;
}