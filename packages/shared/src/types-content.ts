// Shared TypeScript types for TechQuest - Part 4: Content
import { z } from 'zod';
import { 
  CurrencyType, 
  MasteryLevel, 
  NodeStatus, 
  SkillNodeType, 
  Wallet,
  SkillTree,
  SkillTreeNode
} from './types';
import { LivesConfig } from './types-lives-hints';

// ============================================================================
// Content Types
// ============================================================================

export interface LearningNode {
  id: string;
  type: 'lesson' | 'challenge' | 'project' | 'quiz' | 'boss';
  title: string;
  description: string;
  prerequisites: string[];
  xp_reward: number;
  currency_rewards: Record<CurrencyType, number>;
  estimated_time_minutes: number;
  content: string; // MDX content
  interactive_components?: string[];
  assessment_criteria?: AssessmentCriteria;
}

export interface AssessmentCriteria {
  passing_score: number;
  mastery_score: number;
  time_limit_seconds?: number;
  allowed_attempts?: number;
  hint_penalty?: number;
}

export interface SubjectPack {
  id: string;
  name: string;
  version: string;
  author: string;
  license: string;
  game_engine: 'rpg' | 'simulation' | 'puzzle' | 'testlab' | 'prompt' | 'board';
  life_config: LivesConfig;
  hint_token_earn_rules: EarnRule[];
  nodes: LearningNode[];
  skill_tree: SkillTree;
  boss_battles: BossBattle[];
  projects: ProjectDefinition[];
}

export interface EarnRule {
  trigger: 'daily_login' | 'perfect_score' | 'mastery_achieved' | 'streak_milestone' | 'project_complete';
  reward: Partial<Wallet>;
  condition?: string;
}

export interface BossBattle {
  id: string;
  name: string;
  description: string;
  required_nodes: string[];
  challenges: BossChallenge[];
  rewards: Wallet;
}

export interface BossChallenge {
  id: string;
  type: 'coding' | 'design' | 'debugging' | 'architecture' | 'quiz';
  title: string;
  description: string;
  starter_code?: string;
  solution_template?: string;
  evaluation_criteria: EvaluationCriteria;
}

export interface EvaluationCriteria {
  tests_passed_weight: number;
  code_quality_weight: number;
  performance_weight: number;
  creativity_weight: number;
  min_score_to_pass: number;
}

export interface ProjectDefinition {
  id: string;
  name: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  estimated_hours: number;
  prerequisites: string[];
  deliverables: ProjectDeliverable[];
  evaluation_rubric: ProjectRubric;
}

export interface ProjectDeliverable {
  name: string;
  description: string;
  type: 'code' | 'document' | 'diagram' | 'presentation' | 'deployed_app';
  required: boolean;
}

export interface ProjectRubric {
  criteria: RubricCriterion[];
  passing_threshold: number;
}

export interface RubricCriterion {
  name: string;
  description: string;
  weight: number;
  levels: RubricLevel[];
}

export interface RubricLevel {
  score: number;
  description: string;
}