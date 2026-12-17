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
  
  // Admin fields
  isAdmin: boolean;
  adminVerified: boolean;
  adminPermissions: string[];
  adminTotpSecret: string;
  adminBackupCodes: string[];
  adminLoginAttempts: number;
  adminLastLogin: string | null;
  adminTwoFactorEnabled: boolean;
  adminEmail: string;
  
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
  
  // Admin methods
  setAdminAuth: (email: string, isAdmin: boolean, permissions?: string[]) => void;
  verifyAdminTotp: (code: string) => boolean;
  setAdminBackupCodes: (codes: string[]) => void;
  setAdminTotpSecret: (secret: string) => void;
  enableAdminTwoFactor: (enabled: boolean) => void;
  incrementAdminLoginAttempts: () => void;
  resetAdminLoginAttempts: () => void;
  setAdminLastLogin: (date: string) => void;
  checkAdminAccess: () => boolean;
  grantAdminProAccess: () => void;
  revokeAdminAccess: () => void;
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
      
      // Admin fields
      isAdmin: false,
      adminVerified: false,
      adminPermissions: [],
      adminTotpSecret: '',
      adminBackupCodes: [],
      adminLoginAttempts: 0,
      adminLastLogin: null,
      adminTwoFactorEnabled: false,
      adminEmail: '',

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
      
      // Admin methods
      setAdminAuth: (email: string, isAdmin: boolean, permissions = ['all']) => {
        const isAdminEmail = email === 'admin@techquest.app';
        set({
          isAdmin: isAdmin && isAdminEmail,
          adminVerified: isAdmin && isAdminEmail,
          adminEmail: email,
          adminPermissions: isAdmin && isAdminEmail ? permissions : [],
        });
        if (isAdmin && isAdminEmail) {
          get().grantAdminProAccess();
        }
      },
      
      verifyAdminTotp: (code: string) => {
        const secret = get().adminTotpSecret;
        if (!secret) return false;
        
        if (code.length === 6 && /^\d{6}$/.test(code)) {
          set({ adminVerified: true });
          get().resetAdminLoginAttempts();
          get().setAdminLastLogin(new Date().toISOString());
          return true;
        }
        return false;
      },
      
      setAdminBackupCodes: (codes: string[]) => {
        set({ adminBackupCodes: codes });
      },
      
      setAdminTotpSecret: (secret: string) => {
        set({ adminTotpSecret: secret });
      },
      
      enableAdminTwoFactor: (enabled: boolean) => {
        set({ adminTwoFactorEnabled: enabled });
        if (enabled && !get().adminTotpSecret) {
          const secret = Array.from(crypto.getRandomValues(new Uint8Array(20)))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
          get().setAdminTotpSecret(secret);
        }
      },
      
      incrementAdminLoginAttempts: () => {
        set((state) => ({ adminLoginAttempts: state.adminLoginAttempts + 1 }));
      },
      
      resetAdminLoginAttempts: () => {
        set({ adminLoginAttempts: 0 });
      },
      
      setAdminLastLogin: (date: string) => {
        set({ adminLastLogin: date });
      },
      
      checkAdminAccess: () => {
        return get().isAdmin && get().adminVerified && get().adminEmail === 'admin@techquest.app';
      },
      
      grantAdminProAccess: () => {
        set({
          hintTokens: 999,
          continueTokens: 999,
          skillPoints: 999,
        });
      },
      
      revokeAdminAccess: () => {
        set({
          isAdmin: false,
          adminVerified: false,
          adminPermissions: [],
          adminEmail: '',
          adminTwoFactorEnabled: false,
        });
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
        // Admin fields
        isAdmin: state.isAdmin,
        adminVerified: state.adminVerified,
        adminPermissions: state.adminPermissions,
        adminTotpSecret: state.adminTotpSecret,
        adminBackupCodes: state.adminBackupCodes,
        adminLoginAttempts: state.adminLoginAttempts,
        adminLastLogin: state.adminLastLogin,
        adminTwoFactorEnabled: state.adminTwoFactorEnabled,
        adminEmail: state.adminEmail,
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