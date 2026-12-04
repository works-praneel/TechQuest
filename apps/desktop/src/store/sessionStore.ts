import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { GameSession, AutoSaveConfig, SaveReason } from '@techquest/shared';

interface SessionState {
  currentSession: GameSession | null;
  autoSaveConfig: AutoSaveConfig;
  lastAutoSave: number;
  isDirty: boolean;
  
  createSession: (session: GameSession) => void;
  updateSession: (updates: Partial<GameSession>) => void;
  deleteSession: () => void;
  markDirty: () => void;
  markClean: () => void;
  updateAutoSaveConfig: (config: Partial<AutoSaveConfig>) => void;
  shouldAutoSave: () => boolean;
}

const defaultAutoSaveConfig: AutoSaveConfig = {
  enabled: true,
  interval_seconds: 30,
  save_on_node_complete: true,
  save_on_level_up: true,
  save_on_game_over: true,
  save_on_background: true,
  max_save_slots: 5,
  keep_save_history: true,
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      currentSession: null,
      autoSaveConfig: defaultAutoSaveConfig,
      lastAutoSave: Date.now(),
      isDirty: false,

      createSession: (session) => set({
        currentSession: session,
        lastAutoSave: Date.now(),
        isDirty: false,
      }),

      updateSession: (updates) => set((state) => ({
        currentSession: state.currentSession ? {
          ...state.currentSession,
          ...updates,
          updated_at: new Date().toISOString(),
          version: state.currentSession.version + 1,
        } : null,
        isDirty: true,
      })),

      deleteSession: () => set({
        currentSession: null,
        isDirty: false,
      }),

      markDirty: () => set({ isDirty: true }),
      markClean: () => set({ isDirty: false }),

      updateAutoSaveConfig: (config) => set((state) => ({
        autoSaveConfig: { ...state.autoSaveConfig, ...config },
      })),

      shouldAutoSave: () => {
        const state = get();
        if (!state.autoSaveConfig.enabled || !state.currentSession || !state.currentSession.is_active) {
          return false;
        }
        const elapsed = Date.now() - state.lastAutoSave;
        return elapsed >= state.autoSaveConfig.interval_seconds * 1000;
      },
    }),
    {
      name: 'techquest-session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentSession: state.currentSession,
        autoSaveConfig: state.autoSaveConfig,
      }),
    }
  )
);