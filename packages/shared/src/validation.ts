// Shared TypeScript validation schemas for TechQuest - Part 1
import { z } from 'zod';
import { 
  CurrencyType, 
  MasteryLevel, 
  NodeStatus, 
  SkillNodeType,
  type Wallet,
  type XpCurve,
  type SkillTreeNode,
  type SkillTree,
  type NodeProgress,
  type SkillTreeState,
} from './types';
import type { LivesConfig } from './types-lives-hints';

// Re-export all types for convenience
export type {
  CurrencyType,
  MasteryLevel,
  NodeStatus,
  SkillNodeType,
  Wallet,
  XpCurve,
  SkillTreeNode,
  SkillTree,
  NodeProgress,
  SkillTreeState,
  LivesConfig,
};

// Validation Schemas - Core Progression
export const XpCurveSchema = z.object({
  base_xp: z.number().positive(),
  exponent: z.number().positive(),
  max_level: z.number().positive().max(1000),
});

export const WalletSchema = z.object({
  xp: z.number().nonnegative(),
  hint_tokens: z.number().nonnegative(),
  continue_tokens: z.number().nonnegative(),
  skill_points: z.number().nonnegative(),
});

export const SkillTreeNodeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  xp_reward: z.number().nonnegative(),
  currency_rewards: z.record(z.nativeEnum(CurrencyType), z.number().nonnegative()),
  prerequisites: z.array(z.string()),
  position: z.tuple([z.number(), z.number()]),
  node_type: z.nativeEnum(SkillNodeType),
  max_mastery: z.nativeEnum(MasteryLevel),
});

export const SkillTreeSchema = z.object({
  subject_id: z.string().min(1),
  name: z.string().min(1),
  nodes: z.record(z.string(), SkillTreeNodeSchema),
  root_nodes: z.array(z.string()),
});

export const NodeProgressSchema = z.object({
  node_id: z.string().min(1),
  status: z.nativeEnum(NodeStatus),
  attempts: z.number().nonnegative(),
  best_score: z.number().min(0).max(100),
  lives_lost: z.number().nonnegative(),
  hints_used: z.number().nonnegative(),
  time_spent_seconds: z.number().nonnegative(),
  completed_at: z.string().datetime().nullable(),
  mastery_level: z.nativeEnum(MasteryLevel),
});

export const SkillTreeStateSchema = z.object({
  subject_id: z.string().min(1),
  node_progress: z.record(z.string(), NodeProgressSchema),
  wallet: WalletSchema,
  current_level: z.number().positive(),
  total_xp: z.number().nonnegative(),
  streak_days: z.number().nonnegative(),
  last_active: z.string().datetime(),
  version: z.number().positive(),
});

export const LivesConfigSchema = z.object({
  initial_lives: z.number().positive().max(10),
  max_lives: z.number().positive().max(10),
  earn_on_level_up: z.number().nonnegative(),
  earn_on_perfect_score: z.number().nonnegative(),
  lose_on_wrong_answer: z.number().nonnegative(),
  lose_on_hint_tier2: z.number().nonnegative(),
  lose_on_hint_tier3: z.number().nonnegative(),
  continue_token_cost: z.number().positive(),
});