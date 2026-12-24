// TechQuest Shared Authentication Module
// ============================================================================
// Platform-agnostic authentication utilities and types for Supabase Auth.
// Used by web, desktop, and mobile apps.

import type { User as SupabaseUser, Session, AuthChangeEvent } from '@supabase/supabase-js';
import type { User as SharedUser } from './types-user-auth';
import { AuthProvider, UserRole } from './types-user-auth';

// ===========================================================================
// Constants
// ===========================================================================

export const AUTH_STORAGE_KEY = 'techquest-auth';
export const TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000; // 5 minutes before expiry

// ===========================================================================
// Types
// ============================================================================

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  tokenType: 'bearer';
}

export interface AuthState {
  user: SharedUser | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  authError: Error | null;
}

export interface OAuthProviderConfig {
  provider: 'github' | 'google' | 'discord';
  redirectTo: string;
  scopes?: string;
  queryParams?: Record<string, string>;
}

export interface SignUpData {
  email: string;
  password: string;
  username: string;
  redirectTo?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export function getOAuthProviders(): Record<string, OAuthProviderConfig> {
  if (typeof window === 'undefined') {
    return {};
  }
  return {
    github: {
      provider: 'github',
      redirectTo: `${window.location.origin}/auth/callback`,
      scopes: 'read:user user:email',
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
    google: {
      provider: 'google',
      redirectTo: `${window.location.origin}/auth/callback`,
      scopes: 'openid email profile',
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
    discord: {
      provider: 'discord',
      redirectTo: `${window.location.origin}/auth/callback`,
      scopes: 'identify email',
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
  };
}

export const OAUTH_PROVIDERS = getOAuthProviders();

// ============================================================================
// Token Utilities
// ============================================================================

export function parseJWT(token: string): Record<string, unknown> | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string, bufferMs = TOKEN_REFRESH_BUFFER_MS): boolean {
  const payload = parseJWT(token);
  if (!payload || !payload.exp) return true;
  const expiryMs = (payload.exp as number) * 1000;
  return Date.now() + bufferMs >= expiryMs;
}

export function getTokenExpiry(token: string): number | null {
  const payload = parseJWT(token);
  if (!payload || !payload.exp) return null;
  return (payload.exp as number) * 1000;
}

export function createAuthTokens(session: Session): AuthTokens {
  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token!,
    expiresAt: getTokenExpiry(session.access_token) || Date.now() + 3600000,
    tokenType: 'bearer',
  };
}

// ============================================================================
// User Mapping
// ============================================================================

export function mapSupabaseUserToShared(supabaseUser: SupabaseUser, profile?: Partial<SharedUser>): SharedUser {
  const metadata = supabaseUser.user_metadata || {};
  const appMetadata = supabaseUser.app_metadata || {};

  // SECURITY: role must come from app_metadata only. user_metadata is writable
  // by the user via supabase.auth.updateUser({ data: ... }) and must never
  // be trusted for authorization. app_metadata is only writable by the
  // service role / Admin API. Server-side authorization should also call the
  // admin_has_access() RPC, which reads auth.users directly.
  const role = (appMetadata.role || UserRole.User) as UserRole;

  return {
    id: supabaseUser.id,
    email: supabaseUser.email!,
    username: metadata.username || metadata.name || supabaseUser.email!.split('@')[0],
    display_name: metadata.display_name || metadata.full_name || metadata.name || null,
    role,
    avatar_url: metadata.avatar_url || metadata.picture || null,
    auth_provider: (appMetadata.provider as AuthProvider) ?? AuthProvider.Email,
    mfa_enabled: supabaseUser.factors?.some((f: { factor_type: string; status: string }) => f.factor_type === 'totp' && f.status === 'verified') || false,
    preferences: {
      theme: 'system',
      language: 'en',
      sound_enabled: true,
      music_enabled: true,
      auto_save_enabled: true,
      hint_tokens_notifications: true,
      streak_reminders: true,
      analytics_opt_in: false,
      ...profile?.preferences,
    },
    created_at: supabaseUser.created_at,
    last_login_at: supabaseUser.last_sign_in_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...profile,
  };
}

export function isAdminUser(user: SharedUser | null): boolean {
  return user?.role === UserRole.Admin;
}

export function isModeratorUser(user: SharedUser | null): boolean {
  return user?.role === UserRole.Moderator || user?.role === UserRole.Admin;
}

// ============================================================================
// Session Management
// ============================================================================

export async function refreshSession(supabaseClient: any): Promise<Session | null> {
  const { data, error } = await supabaseClient.auth.refreshSession();
  if (error) {
    console.error('Session refresh failed:', error);
    return null;
  }
  return data.session;
}

export async function revokeAllSessions(supabaseClient: any): Promise<boolean> {
  const { error } = await supabaseClient.auth.signOut({ scope: 'global' });
  if (error) {
    console.error('Global sign out failed:', error);
    return false;
  }
  return true;
}

export async function revokeCurrentSession(supabaseClient: any): Promise<boolean> {
  const { error } = await supabaseClient.auth.signOut({ scope: 'local' });
  if (error) {
    console.error('Local sign out failed:', error);
    return false;
  }
  return true;
}

// ============================================================================
// MFA/TOTP Helpers
// ============================================================================

export async function enrollMFA(supabaseClient: any): Promise<MFAChallenge | null> {
  const { data, error } = await supabaseClient.auth.mfa.enroll({
    factorType: 'totp',
    friendlyName: 'TechQuest Authenticator',
  });
  if (error) {
    console.error('MFA enrollment failed:', error);
    return null;
  }
  return {
    factorId: data.factor.id,
    challengeId: data.challenge.id,
    expiresAt: Date.now() + 60000, // 1 minute
  };
}

export async function verifyMFA(supabaseClient: any, data: MFAVerifyData): Promise<boolean> {
  const { error } = await supabaseClient.auth.mfa.verify({
    factorId: data.factorId,
    challengeId: data.challengeId,
    code: data.code,
  });
  if (error) {
    console.error('MFA verification failed:', error);
    return false;
  }
  return true;
}

export async function unenrollMFA(supabaseClient: any, factorId: string): Promise<boolean> {
  const { error } = await supabaseClient.auth.mfa.unenroll({ factorId });
  if (error) {
    console.error('MFA unenrollment failed:', error);
    return false;
  }
  return true;
}

export async function listMFAFactors(supabaseClient: any) {
  const { data, error } = await supabaseClient.auth.mfa.listFactors();
  if (error) {
    console.error('List MFA factors failed:', error);
    return [];
  }
  return data.all.filter((f: { status: string }) => f.status === 'verified');
}

// ============================================================================
// Admin Helpers
// ============================================================================

export interface AdminPermissions {
  canManageContent: boolean;
  canManageUsers: boolean;
  canViewAnalytics: boolean;
  canManageSettings: boolean;
  canAccessAdminDashboard: boolean;
}

// ============================================================================
// Storage Helpers (Platform-agnostic)
// ============================================================================

export interface AuthStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createWebStorageAdapter(): AuthStorageAdapter {
  if (typeof window === 'undefined') {
    return createMemoryStorageAdapter();
  }
  return {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
    removeItem: (key) => window.localStorage.removeItem(key),
  };
}

export function createSessionStorageAdapter(): AuthStorageAdapter {
  if (typeof window === 'undefined') {
    return createMemoryStorageAdapter();
  }
  return {
    getItem: (key) => window.sessionStorage.getItem(key),
    setItem: (key, value) => window.sessionStorage.setItem(key, value),
    removeItem: (key) => window.sessionStorage.removeItem(key),
  };
}

export function createMemoryStorageAdapter(): AuthStorageAdapter {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) || null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key),
  };
}

// ============================================================================
// Validation
// ============================================================================

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 8) errors.push('Password must be at least 8 characters');
  if (password.length > 64) errors.push('Password must be at most 64 characters');
  if (!/[A-Z]/.test(password)) errors.push('Password must contain at least one uppercase letter');
  if (!/[a-z]/.test(password)) errors.push('Password must contain at least one lowercase letter');
  if (!/[0-9]/.test(password)) errors.push('Password must contain at least one number');
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('Password must contain at least one special character');
  return { valid: errors.length === 0, errors };
}

export function validateUsername(username: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (username.length < 3) errors.push('Username must be at least 3 characters');
  if (username.length > 30) errors.push('Username must be at most 30 characters');
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) errors.push('Username can only contain letters, numbers, underscores, and hyphens');
  return { valid: errors.length === 0, errors };
}

// ============================================================================
// Re-exports (avoid User conflict)
// ============================================================================

export type { Session, AuthChangeEvent, User as SupabaseUser } from '@supabase/supabase-js';

export const DEFAULT_ADMIN_PERMISSIONS: AdminPermissions = {
  canManageContent: true,
  canManageUsers: true,
  canViewAnalytics: true,
  canManageSettings: true,
  canAccessAdminDashboard: true,
};

export function getAdminPermissions(user: SharedUser | null): AdminPermissions {
  if (!isAdminUser(user)) {
    return {
      canManageContent: false,
      canManageUsers: false,
      canViewAnalytics: false,
      canManageSettings: false,
      canAccessAdminDashboard: false,
    };
  }
  return DEFAULT_ADMIN_PERMISSIONS;
}

// ============================================================================
// Auth Event Helpers
// ============================================================================

export type AuthStateChangeCallback = (event: AuthChangeEvent, session: Session | null) => void;

export function createAuthStateListener(
  supabaseClient: any,
  callback: AuthStateChangeCallback
): { unsubscribe: () => void } {
  const { data: { subscription } } = supabaseClient.auth.onAuthStateChange(callback);
  return {
    unsubscribe: () => subscription.unsubscribe(),
  };
}

export interface ResetPasswordData {
  email: string;
  redirectTo?: string;
}

export interface UpdatePasswordData {
  password: string;
}

export interface MFAChallenge {
  factorId: string;
  challengeId: string;
  expiresAt: number;
}

export interface MFAVerifyData {
  factorId: string;
  challengeId: string;
  code: string;
}

