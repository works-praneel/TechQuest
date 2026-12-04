import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { LivesState, LivesConfig } from '@techquest/shared';

interface LivesStateStore {
  currentLives: LivesState | null;
  
  createSession: (config: LivesConfig) => void;
  loseLife: (amount: number) => boolean;
  gainLife: (amount: number) => number;
  useContinue: (hintTokens: number) => { success: boolean; hintTokens: number };
  reset: () => void;
  isGameOver: () => boolean;
  getLivesRemaining: () => number;
}

const defaultConfig: LivesConfig = {
  initial_lives: 3,
  max_lives: 5,
  earn_on_level_up: 1,
  earn_on_perfect_score: 1,
  lose_on_wrong_answer: 1,
  lose_on_hint_tier2: 0,
  lose_on_hint_tier3: 1,
  continue_token_cost: 10,
};

export const useLivesStore = create<LivesStateStore>()(
  persist(
    (set, get) => ({
      currentLives: null,

      createSession: (config) => set({
        currentLives: {
          current_lives: config.initial_lives,
          max_lives: config.max_lives,
          config,
          total_lives_lost: 0,
          total_lives_earned: 0,
          continues_used: 0,
          last_updated: new Date().toISOString(),
        },
      }),

      loseLife: (amount) => {
        const state = get();
        if (!state.currentLives || state.currentLives.current_lives === 0) {
          return false;
        }
        
        const loss = Math.min(amount, state.currentLives.current_lives);
        set({
          currentLives: {
            ...state.currentLives,
            current_lives: state.currentLives.current_lives - loss,
            total_lives_lost: state.currentLives.total_lives_lost + loss,
            last_updated: new Date().toISOString(),
          },
        });
        return true;
      },

      gainLife: (amount) => {
        const state = get();
        if (!state.currentLives) return 0;
        
        const gained = Math.min(amount, state.currentLives.max_lives - state.currentLives.current_lives);
        set({
          currentLives: {
            ...state.currentLives,
            current_lives: state.currentLives.current_lives + gained,
            total_lives_earned: state.currentLives.total_lives_earned + gained,
            last_updated: new Date().toISOString(),
          },
        });
        return gained;
      },

      useContinue: (hintTokens) => {
        const state = get();
        if (!state.currentLives) return { success: false, hintTokens };
        
        const cost = state.currentLives.config.continue_token_cost;
        if (hintTokens < cost) {
          return { success: false, hintTokens };
        }
        
        set({
          currentLives: {
            ...state.currentLives,
            current_lives: state.currentLives.config.initial_lives,
            continues_used: state.currentLives.continues_used + 1,
            last_updated: new Date().toISOString(),
          },
        });
        return { success: true, hintTokens: hintTokens - cost };
      },

      reset: () => {
        const state = get();
        if (!state.currentLives) return;
        
        set({
          currentLives: {
            ...state.currentLives,
            current_lives: state.currentLives.config.initial_lives,
            last_updated: new Date().toISOString(),
          },
        });
      },

      isGameOver: () => {
        const state = get();
        return !state.currentLives || state.currentLives.current_lives === 0;
      },

      getLivesRemaining: () => {
        const state = get();
        return state.currentLives?.current_lives || 0;
      },
    }),
    {
      name: 'techquest-lives',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentLives: state.currentLives,
      }),
    }
  )
);