// Shared TypeScript types for TechQuest - Part 5: User & Auth
import { z } from 'zod';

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

export interface User {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  preferences: UserPreferences;
  auth_provider: AuthProvider;
  mfa_enabled: boolean;
  created_at: string;
  last_login_at: string;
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
  preferences: UserPreferencesSchema,
  auth_provider: z.nativeEnum(AuthProvider),
  mfa_enabled: z.boolean(),
  created_at: z.string().datetime(),
  last_login_at: z.string().datetime(),
});