import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, UserPreferences } from '@techquest/shared';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  refreshToken: string | null;
  theme: 'light' | 'dark' | 'system';
  isSidebarOpen: boolean;
  xp: number;
  level: number;
  hintTokens: number;
  continueTokens: number;
  skillPoints: number;
  streakDays: number;
  
  setAuth: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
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
  syncWithSupabase: () => void;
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
      isAuthenticated: false,
      token: null,
      refreshToken: null,
      theme: 'system',
      isSidebarOpen: true,
      xp: 0,
      level: 1,
      hintTokens: 3,
      continueTokens: 1,
      skillPoints: 0,
      streakDays: 0,

      setAuth: (user, token, refreshToken) => set({
        user,
        isAuthenticated: true,
        token,
        refreshToken,
        xp: 0,
        level: 1,
      }),

      logout: () => set({
        user: null,
        isAuthenticated: false,
        token: null,
        refreshToken: null,
        xp: 0,
        level: 1,
        hintTokens: 3,
        continueTokens: 1,
        skillPoints: 0,
        streakDays: 0,
      }),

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
        const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(state.theme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        
        if (nextTheme === 'dark' || (nextTheme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        
        return { theme: nextTheme };
      }),

      setTheme: (theme) => set(() => {
        if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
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
      syncWithSupabase: async () => {
        const { data: { session } } = await import('../lib/supabase').then(m => m.supabase.auth.getSession());
        if (session) {
          // Refresh session or update tokens in store
          set({ token: session.access_token, refreshToken: session.refresh_token });
        } else {
          set({ user: null, isAuthenticated: false, token: null });
        }
      },
    }),
    {
      name: 'techquest-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        theme: state.theme,
        isSidebarOpen: state.isSidebarOpen,
        xp: state.xp,
        level: state.level,
        hintTokens: state.hintTokens,
        continueTokens: state.continueTokens,
        skillPoints: state.skillPoints,
        streakDays: state.streakDays,
      }),
    }
  )
);

if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('techquest-auth');
  if (stored) {
    try {
      const { state } = JSON.parse(stored);
      if (state.theme === 'dark' || (state.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {
      // Ignore parse errors
    }
  }
}