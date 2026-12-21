// TechQuest Shared Package - Main Entry Point
// ============================================================================
// Types
// ============================================================================

// Core progression types
export * from './types';

// Lives & Hints types
export * from './types-lives-hints';

// Session & Sync types
export * from './types-session';

export * from './sync';

// Auth utilities
export * from './auth';

// Security utilities (rate limiting, session timeout)
export * from './security';

// Payment utilities (subscriptions, Stripe)
export * from './payment';

// About page
export * from './about';

// Content types
export * from './types-content';

// User & Auth types
export * from './types-user-auth';

// Database types (generated from Supabase)
export * from './types-database';

// Re-export Database type explicitly
export type { Database } from './types-database';

// ============================================================================
// Additional exports for storage and app packages
// ============================================================================

// Type aliases for storage package convenience
export { AuthProvider } from './types-user-auth';
export type { User, UserPreferences } from './types-user-auth';
export { mapSupabaseUserToShared, isAdminUser, getAdminPermissions, createAuthTokens, revokeAllSessions, revokeCurrentSession } from './auth';

// ============================================================================
// Validation
// ============================================================================
export * from './validation';

// ============================================================================
// Utilities
// ============================================================================
export { cn } from './utils';

// ============================================================================
// Constants
// ============================================================================

export const SUBJECTS = [
  'blockchain',
  'iot',
  'cybersecurity',
  'devops',
  'agile',
  'dsa',
  'oops',
  'computer-networks',
  'system-design',
  'programming-languages',
  'gen-ai',
  'agentic-ai',
  'software-testing',
  'software-debugging',
  'test-case-design',
] as const;

export type SubjectId = typeof SUBJECTS[number];

export const GAME_ENGINES = [
  'rpg',
  'simulation', 
  'puzzle',
  'testlab',
  'prompt',
  'board',
] as const;

export type GameEngineType = typeof GAME_ENGINES[number];

export const DEFAULT_XP_CURVE = {
  base_xp: 100,
  exponent: 1.5,
  max_level: 100,
};

export const DEFAULT_LIVES_CONFIG = {
  initial_lives: 3,
  max_lives: 5,
  earn_on_level_up: 1,
  earn_on_perfect_score: 1,
  lose_on_wrong_answer: 1,
  lose_on_hint_tier2: 0,
  lose_on_hint_tier3: 1,
  continue_token_cost: 10,
};

export const DEFAULT_AUTO_SAVE_CONFIG = {
  enabled: true,
  interval_seconds: 30,
  save_on_node_complete: true,
  save_on_level_up: true,
  save_on_game_over: true,
  save_on_background: true,
  max_save_slots: 5,
  keep_save_history: true,
};

export const HINT_TIER_COSTS = {
  1: 0,  // Free
  2: 1,  // Guided
  3: 3,  // Solution
} as const;