// Shared TypeScript types for TechQuest - Part 1: Progression
import { z } from 'zod';

export enum CurrencyType {
  Xp = 'xp',
  HintTokens = 'hint_tokens',
  ContinueTokens = 'continue_tokens',
  SkillPoints = 'skill_points',
}

export enum MasteryLevel {
  None = 0,
  Basic = 1,
  Proficient = 2,
  Mastered = 3,
}

export enum NodeStatus {
  Locked = 'locked',
  Available = 'available',
  InProgress = 'in_progress',
  Completed = 'completed',
  Mastered = 'mastered',
}

export enum SkillNodeType {
  Lesson = 'lesson',
  Challenge = 'challenge',
  Project = 'project',
  Quiz = 'quiz',
  Boss = 'boss',
  Certification = 'certification',
}

export interface XpCurve {
  base_xp: number;
  exponent: number;
  max_level: number;
}

export interface Wallet {
  xp: number;
  hint_tokens: number;
  continue_tokens: number;
  skill_points: number;
}

export interface SkillTreeNode {
  id: string;
  name: string;
  description: string;
  xp_reward: number;
  currency_rewards: Record<CurrencyType, number>;
  prerequisites: string[];
  position: [number, number];
  node_type: SkillNodeType;
  max_mastery: MasteryLevel;
}

export interface SkillTree {
  subject_id: string;
  name: string;
  nodes: Record<string, SkillTreeNode>;
  root_nodes: string[];
}

export interface NodeProgress {
  node_id: string;
  status: NodeStatus;
  attempts: number;
  best_score: number;
  lives_lost: number;
  hints_used: number;
  time_spent_seconds: number;
  completed_at: string | null;
  mastery_level: MasteryLevel;
}

export interface SkillTreeState {
  subject_id: string;
  node_progress: Record<string, NodeProgress>;
  wallet: Wallet;
  current_level: number;
  total_xp: number;
  streak_days: number;
  last_active: string;
  version: number;
}

export interface DailyLoginReward {
  hint_tokens: number;
  continue_tokens: number;
  skill_points: number;
  streak_days: number;
}