// Content Types for TechQuest Subject Packs
// Note: CurrencyType, MasteryLevel, NodeStatus, SkillTreeNode are re-exported from './types'
// to avoid duplicate exports. This file only contains content-specific types.

export type NodeType =
  | 'lesson'
  | 'challenge'
  | 'quiz'
  | 'project'
  | 'boss'
  | 'checkpoint';

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export interface Position {
  x: number;
  y: number;
}

export interface CurrencyRewards {
  xp: number;
  hint_tokens: number;
  continue_tokens: number;
  skill_points?: number;
}

export interface NodeContent {
  type: 'markdown' | 'mdx' | 'code' | 'interactive';
  source: string;
  language?: string;
}

export interface ContentSkillTreeNode {
  id: string;
  title: string;
  type: NodeType;
  description: string;
  xp_reward: number;
  currency_rewards: CurrencyRewards;
  estimated_minutes: number;
  difficulty: DifficultyLevel;
  prerequisites: string[];
  content: NodeContent;
  tags: string[];
  position: Position;
  is_boss: boolean;
  is_checkpoint: boolean;
}

export interface SubjectPack {
  id: string;
  name: string;
  version: string;
  description: string;
  icon: string;
  color: string;
  estimated_hours: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  prerequisites: string[];
  nodes: ContentSkillTreeNode[];
}

export interface SubjectPackMetadata {
  id: string;
  name: string;
  version: string;
  description: string;
  icon: string;
  color: string;
  estimated_hours: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  tags: string[];
  prerequisites: string[];
  node_count: number;
  total_xp: number;
  total_estimated_minutes: number;
  lesson_count: number;
  challenge_count: number;
  quiz_count: number;
  project_count: number;
  boss_count: number;
  checkpoint_count: number;
}