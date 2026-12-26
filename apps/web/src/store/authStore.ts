import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import type { Session, AuthChangeEvent } from '@supabase/supabase-js';
import {
  User as SharedUser,
  UserPreferences,
  isAdminUser,
  getAdminPermissions,
  mapSupabaseUserToShared,
  revokeAllSessions,
  revokeCurrentSession,
  createSessionTimeoutManager,
  DEFAULT_SESSION_TIMEOUT_CONFIG,
} from '@techquest/shared';

interface AuthState {
  user: SharedUser | null;
  session: Session | null;
  isAuthenticated: boolean | undefined;
  isLoading: boolean;
  authError: Error | null;
  theme: 'light' | 'dark' | 'system';
  isSidebarOpen: boolean;
  xp: number;
  level: number;
  hintTokens: number;
  continueTokens: number;
  skillPoints: number;
  streakDays: number;

  // Admin fields (derived from user role)
  isAdmin: boolean;
  adminPermissions: ReturnType<typeof getAdminPermissions>;

  setAuth: (user: SharedUser, session: Session) => void;
  logout: (scope?: 'local' | 'global') => Promise<void>;
  updateUser: (updates: Partial<SharedUser>) => void;
  updatePreferences: (preferences: Partial<UserPreferences>) => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  addXp: (amount: number) => void;
  addHintTokens: (amount: number) => void;
  spendHintTokens: (amount: number) => boolean;
  addContinueTokens: (amount: number) => void;
  spendContinueTokens: (amount: number) => boolean;
  addSkillPoints: (amount: number) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  checkAdminAccess: () => boolean;
  syncWithSupabase: () => Promise<void>;
  initializeAuth: () => Promise<() => void>;
  sessionTimeoutManager: { destroy: () => void } | null;
}

const calculateLevel = (totalXp: number): number => {
  const baseXp = 100;
  const exponent = 1.5;
  let level = 1;
  let requiredXp = baseXp;
  let accumulatedXp = 0;

  while (accumulatedXp + requiredXp <= totalXp) {
    accumulatedXp += requiredXp;
    level++;
    requiredXp = Math.floor(baseXp * Math.pow(level, exponent));
  }

  return level;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      session: null,
      isAuthenticated: undefined,
      isLoading: true,
      authError: null,
      theme: 'system',
      isSidebarOpen: true,
      xp: 0,
      level: 1,
      hintTokens: 3,
      continueTokens: 1,
      skillPoints: 0,
      streakDays: 0,

      // Admin fields (derived from user role)
      isAdmin: false,
      adminPermissions: {
        canManageContent: false,
        canManageUsers: false,
        canViewAnalytics: false,
        canManageSettings: false,
        canAccessAdminDashboard: false,
      },
      sessionTimeoutManager: null,

      setAuth: (user, session) => {
        // Destroy any existing session timeout manager before creating a new one
        const prevManager = get().sessionTimeoutManager;
        if (prevManager) {
          prevManager.destroy();
        }

        const sessionTimeoutManager = createSessionTimeoutManager(
          DEFAULT_SESSION_TIMEOUT_CONFIG,
          () => {
            // Auto-logout on inactivity timeout
            get().logout();
          }
        );

        const adminPermissions = getAdminPermissions(user);
        set({
          user,
          session,
          isAuthenticated: true,
          isLoading: false,
          xp: 0,
          level: 1,
          isAdmin: isAdminUser(user),
          adminPermissions,
          sessionTimeoutManager,
        });
      },

      logout: async (scope = 'local') => {
        // Destroy session timeout manager
        const manager = get().sessionTimeoutManager;
        if (manager) {
          manager.destroy();
        }

        if (scope === 'global') {
          await revokeAllSessions(supabase);
        } else {
          await revokeCurrentSession(supabase);
        }
        set({
          user: null,
          session: null,
          isAuthenticated: false,
          isLoading: false,
          xp: 0,
          level: 1,
          hintTokens: 3,
          continueTokens: 1,
          skillPoints: 0,
          streakDays: 0,
          isAdmin: false,
          adminPermissions: {
            canManageContent: false,
            canManageUsers: false,
            canViewAnalytics: false,
            canManageSettings: false,
            canAccessAdminDashboard: false,
          },
          sessionTimeoutManager: null,
        });
      },

      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null,
      })),

      updatePreferences: (preferences) => set((state) => ({
        user: state.user ? {
          ...state.user,
          preferences: { ...state.user.preferences, ...preferences }
        } : null,
      })),

      toggleTheme: () => set((state) => {
        const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const currentlyDark = state.theme === 'dark' || (state.theme === 'system' && prefersDark);
        const nextTheme = currentlyDark ? 'light' : 'dark';

        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', nextTheme === 'dark');
        }

        return { theme: nextTheme };
      }),

      setTheme: (theme) => set(() => {
        const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (typeof document !== 'undefined') {
          document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'system' && prefersDark));
        }
        return { theme };
      }),

      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      setSidebarOpen: (open) => set({ isSidebarOpen: open }),

      addXp: (amount) => set((state) => {
        const newXp = state.xp + amount;
        const newLevel = calculateLevel(newXp);
        return { xp: newXp, level: newLevel };
      }),

      addHintTokens: (amount) => set((state) => ({
        hintTokens: Math.min(state.hintTokens + amount, 999)
      })),

      spendHintTokens: (amount) => {
        const state = get();
        if (state.hintTokens >= amount) {
          set({ hintTokens: state.hintTokens - amount });
          return true;
        }
        return false;
      },

      addContinueTokens: (amount) => set((state) => ({
        continueTokens: Math.min(state.continueTokens + amount, 999)
      })),

      spendContinueTokens: (amount) => {
        const state = get();
        if (state.continueTokens >= amount) {
          set({ continueTokens: state.continueTokens - amount });
          return true;
        }
        return false;
      },

      addSkillPoints: (amount) => set((state) => ({
        skillPoints: state.skillPoints + amount
      })),

      incrementStreak: () => set((state) => ({ streakDays: state.streakDays + 1 })),
      resetStreak: () => set({ streakDays: 0 }),
      checkAdminAccess: () => {
        const { user } = get();
        return isAdminUser(user);
      },

      syncWithSupabase: async () => {
        try {
          const { data: { session }, error: sessionError } = await supabase.auth.getSession();
          if (sessionError) throw sessionError;

          if (session) {
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;

            if (user) {
              const sharedUser = mapSupabaseUserToShared(user);
              const adminPermissions = getAdminPermissions(sharedUser);

              // Destroy any existing session timeout manager before creating a new one
              const prevManager = get().sessionTimeoutManager;
              if (prevManager) {
                prevManager.destroy();
              }
              const sessionTimeoutManager = createSessionTimeoutManager(
                DEFAULT_SESSION_TIMEOUT_CONFIG,
                () => {
                  get().logout();
                }
              );

              set({
                user: sharedUser,
                session,
                isAuthenticated: true,
                isLoading: false,
                isAdmin: isAdminUser(sharedUser),
                adminPermissions,
                sessionTimeoutManager,
              });
            }
          } else {
            const manager = get().sessionTimeoutManager;
            if (manager) {
              manager.destroy();
            }
            set({
              user: null,
              session: null,
              isAuthenticated: false,
              isLoading: false,
              isAdmin: false,
              adminPermissions: {
                canManageContent: false,
                canManageUsers: false,
                canViewAnalytics: false,
                canManageSettings: false,
                canAccessAdminDashboard: false,
              },
              sessionTimeoutManager: null,
            });
          }
        } catch (error) {
          console.error('Sync with Supabase failed:', error);
          // If 403 or other auth error, clear local state
          set({ 
            isAuthenticated: false, 
            isLoading: false,
            user: null,
            session: null 
          });
        }
      },

      initializeAuth: async () => {
        set({ isLoading: true });

        // Set up auth state listener
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (_event: AuthChangeEvent, session: Session | null) => {
            if (session) {
              const { data: { user } } = await supabase.auth.getUser();
              if (user) {
                const sharedUser = mapSupabaseUserToShared(user);
                const adminPermissions = getAdminPermissions(sharedUser);

                // Destroy any existing session timeout manager before creating a new one
                const prevManager = get().sessionTimeoutManager;
                if (prevManager) {
                  prevManager.destroy();
                }
                const sessionTimeoutManager = createSessionTimeoutManager(
                  DEFAULT_SESSION_TIMEOUT_CONFIG,
                  () => {
                    get().logout();
                  }
                );

                set({
                  user: sharedUser,
                  session,
                  isAuthenticated: true,
                  isLoading: false,
                  isAdmin: isAdminUser(sharedUser),
                  adminPermissions,
                  sessionTimeoutManager,
                });
              }
            } else {
              const manager = get().sessionTimeoutManager;
              if (manager) {
                manager.destroy();
              }
              set({
                user: null,
                session: null,
                isAuthenticated: false,
                isLoading: false,
                isAdmin: false,
                adminPermissions: {
                  canManageContent: false,
                  canManageUsers: false,
                  canViewAnalytics: false,
                  canManageSettings: false,
                  canAccessAdminDashboard: false,
                },
                sessionTimeoutManager: null,
              });
            }
          }
        );

        // Check for existing session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const sharedUser = mapSupabaseUserToShared(user);
            const adminPermissions = getAdminPermissions(sharedUser);
            set({
              user: sharedUser,
              session,
              isAuthenticated: true,
              isLoading: false,
              isAdmin: isAdminUser(sharedUser),
              adminPermissions,
            });
          }
        } else {
          set({ isLoading: false });
        }

        // Return cleanup function
        return () => subscription.unsubscribe();
      },
    }),
    {
      name: 'techquest-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        session: state.session,
        theme: state.theme,
        isSidebarOpen: state.isSidebarOpen,
        xp: state.xp,
        level: state.level,
        hintTokens: state.hintTokens,
        continueTokens: state.continueTokens,
        skillPoints: state.skillPoints,
        streakDays: state.streakDays,
        // Don't persist admin state - derive from user on load
      }),
    }
  )
);

// Initialize auth on module load
if (typeof window !== 'undefined') {
  let initialTheme: 'light' | 'dark' | 'system' = 'system';
  const stored = localStorage.getItem('techquest-auth');
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      const storedTheme = parsed?.state?.theme;
      if (storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'system') {
        initialTheme = storedTheme;
      }
    } catch (e) {
      // Ignore parse errors
    }
  }
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle(
    'dark',
    initialTheme === 'dark' || (initialTheme === 'system' && prefersDark)
  );

  // Initialize auth listener
  useAuthStore.getState().initializeAuth();
}