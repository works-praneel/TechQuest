// Shared TypeScript types for TechQuest - Part 5: User & Auth
import { z } from 'zod';
import type { Wallet } from './types';

// ============================================================================
// User & Auth Types
// ============================================================================

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  sound_enabled: boolean;
  music_enabled: boolean;
  auto_save_enabled: boolean;
  hint_tokens_notifications: boolean;
  streak_reminders: boolean;
  analytics_opt_in: boolean;
}

export enum AuthProvider {
  Email = 'email',
  GitHub = 'github',
  Google = 'google',
  Microsoft = 'microsoft',
  Discord = 'discord',
}

export enum UserRole {
  User = 'user',
  Moderator = 'moderator',
  Admin = 'admin',
}

export interface User {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  display_name?: string | null;
  role: UserRole;
  preferences: UserPreferences;
  auth_provider: AuthProvider;
  mfa_enabled: boolean;
  created_at: string;
  last_login_at: string;
  updated_at?: string;
}

// ============================================================================
// User Progression Types (for Storage Package)
// ============================================================================

export interface UserProgression {
  user_id: string;
  subject_id: string;
  total_xp: number;
  current_level: number;
  streak_days: number;
  wallet: Wallet;
  last_active_at: string;
  version: number;
}

export interface UserLives {
  user_id: string;
  subject_id: string;
  current_lives: number;
  max_lives: number;
  total_lives_lost: number;
  total_lives_earned: number;
  continues_used: number;
  last_auto_earn_at: string | null;
  version: number;
  last_updated_at: string;
}

export interface UserHint {
  user_id: string;
  subject_id: string;
  node_id: string;
  tier: number;
  is_unlocked: boolean;
  unlocked_at: string | null;
  version: number;
}

export interface UserAchievement {
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  progress: number;
}

export interface GameSession {
  id: string;
  user_id: string;
  subject_id: string;
  session_data: string;
  progression_state: string;
  lives_state: string | null;
  hints_state: string | null;
  current_node_id: string | null;
  current_node_type: string | null;
  time_spent_seconds: number;
  total_time_seconds: number;
  save_reason: string;
  is_checkpoint: boolean;
  is_active: boolean;
  parent_session_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Validation Schemas (Zod) - Combined
// ============================================================================

export const UserPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  language: z.string().min(2).max(5),
  sound_enabled: z.boolean(),
  music_enabled: z.boolean(),
  auto_save_enabled: z.boolean(),
  hint_tokens_notifications: z.boolean(),
  streak_reminders: z.boolean(),
  analytics_opt_in: z.boolean(),
});

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  username: z.string().min(3).max(30),
  avatar_url: z.string().url().optional(),
  role: z.nativeEnum(UserRole).default(UserRole.User),
  preferences: UserPreferencesSchema,
  auth_provider: z.nativeEnum(AuthProvider),
  mfa_enabled: z.boolean(),
  created_at: z.string().datetime(),
  last_login_at: z.string().datetime(),
});