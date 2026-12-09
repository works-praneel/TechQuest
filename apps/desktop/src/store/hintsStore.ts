import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { HintState, Hint, NodeHints } from '@techquest/shared';
import { HintTier, HintTrigger } from '@techquest/shared';

interface HintsStateStore {
  hintStates: Record<string, HintState>;
  registeredHints: Record<string, NodeHints>;
  
  registerHints: (hints: NodeHints) => void;
  getHints: (nodeId: string) => NodeHints | null;
  getHintState: (nodeId: string) => HintState;
  unlockHint: (nodeId: string, tier: HintTier) => boolean;
  useHint: (nodeId: string, tier: HintTier, hintTokens: number) => { success: boolean; hint: Hint | null; hintTokens: number };
  recordFailure: (nodeId: string) => void;
  addTimeSpent: (nodeId: string, seconds: number) => void;
  getAvailableHints: (nodeId: string) => Hint[];
}

const createDefaultState = (nodeId: string): HintState => ({
  node_id: nodeId,
  unlocked_tiers: [HintTier.Free],
  used_tiers: [],
  failure_count: 0,
  time_spent_seconds: 0,
  last_updated: new Date().toISOString(),
});

export const useHintsStore = create<HintsStateStore>()(
  persist(
    (set, get) => ({
      hintStates: {},
      registeredHints: {},

      registerHints: (hints) => set((state) => ({
        registeredHints: {
          ...state.registeredHints,
          [hints.node_id]: hints,
        },
      })),

      getHints: (nodeId) => {
        const state = get();
        return state.registeredHints[nodeId] || null;
      },

      getHintState: (nodeId) => {
        const state = get();
        if (!state.hintStates[nodeId]) {
          set({
            hintStates: {
              ...state.hintStates,
              [nodeId]: createDefaultState(nodeId),
            },
          });
          return createDefaultState(nodeId);
        }
        return state.hintStates[nodeId];
      },

      unlockHint: (nodeId, tier) => {
        const state = get();
        const hints = state.registeredHints[nodeId];
        if (!hints) return false;
        
        const hint = hints.hints.find(h => h.tier === tier);
        if (!hint) return false;
        
        if (hint.trigger === HintTrigger.Manual) {
          const hintState = state.hintStates[nodeId] || createDefaultState(nodeId);
          if (hintState.unlocked_tiers.includes(tier)) return false;
          
          set({
            hintStates: {
              ...state.hintStates,
              [nodeId]: {
                ...hintState,
                unlocked_tiers: [...hintState.unlocked_tiers, tier],
                last_updated: new Date().toISOString(),
              },
            },
          });
        }
        return true;
      },

      useHint: (nodeId, tier, hintTokens) => {
        const state = get();
        const hints = state.registeredHints[nodeId];
        if (!hints) return { success: false, hint: null, hintTokens };
        
        const hint = hints.hints.find(h => h.tier === tier);
        if (!hint) return { success: false, hint: null, hintTokens };
        
        const cost = tier === HintTier.Free ? 0 : tier === HintTier.Guided ? 1 : 3;
        if (hintTokens < cost) {
          return { success: false, hint: null, hintTokens };
        }
        
        const hintState = state.hintStates[nodeId] || createDefaultState(nodeId);
        const wasUnlocked = hintState.unlocked_tiers.includes(tier);
        
        set({
          hintStates: {
            ...state.hintStates,
            [nodeId]: {
              ...hintState,
              unlocked_tiers: wasUnlocked ? hintState.unlocked_tiers : [...hintState.unlocked_tiers, tier],
              used_tiers: [...hintState.used_tiers, tier],
              last_updated: new Date().toISOString(),
            },
          },
        });
        
        return { success: true, hint, hintTokens: hintTokens - cost };
      },

      recordFailure: (nodeId) => {
        const state = get();
        const hintState = state.hintStates[nodeId] || createDefaultState(nodeId);
        const newFailureCount = hintState.failure_count + 1;
        
        const hints = state.registeredHints[nodeId];
        const newUnlockedTiers = [...hintState.unlocked_tiers];
        
        if (hints) {
          hints.hints.forEach(hint => {
            if (hint.trigger === HintTrigger.AutoAfterFailures && hint.auto_unlock_after_failures) {
              if (newFailureCount >= hint.auto_unlock_after_failures && !newUnlockedTiers.includes(hint.tier)) {
                newUnlockedTiers.push(hint.tier);
              }
            }
          });
        }
        
        set({
          hintStates: {
            ...state.hintStates,
            [nodeId]: {
              ...hintState,
              failure_count: newFailureCount,
              unlocked_tiers: newUnlockedTiers,
              last_updated: new Date().toISOString(),
            },
          },
        });
      },

      addTimeSpent: (nodeId, seconds) => {
        const state = get();
        const hintState = state.hintStates[nodeId] || createDefaultState(nodeId);
        const newTimeSpent = hintState.time_spent_seconds + seconds;
        
        const hints = state.registeredHints[nodeId];
        const newUnlockedTiers = [...hintState.unlocked_tiers];
        
        if (hints) {
          hints.hints.forEach(hint => {
            if (hint.trigger === HintTrigger.TimeBased && hint.unlock_condition) {
              if (hint.unlock_condition.startsWith('time_spent_')) {
                const threshold = parseInt(hint.unlock_condition.replace('time_spent_', ''), 10);
                if (newTimeSpent >= threshold && !newUnlockedTiers.includes(hint.tier)) {
                  newUnlockedTiers.push(hint.tier);
                }
              }
            }
          });
        }
        
        set({
          hintStates: {
            ...state.hintStates,
            [nodeId]: {
              ...hintState,
              time_spent_seconds: newTimeSpent,
              unlocked_tiers: newUnlockedTiers,
              last_updated: new Date().toISOString(),
            },
          },
        });
      },

      getAvailableHints: (nodeId) => {
        const state = get();
        const hints = state.registeredHints[nodeId];
        if (!hints) return [];
        
        const hintState = state.hintStates[nodeId];
        if (!hintState) {
          return hints.hints.filter(h => h.tier === HintTier.Free);
        }
        
        return hints.hints.filter(h => hintState.unlocked_tiers.includes(h.tier));
      },
    }),
    {
      name: 'techquest-hints',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        hintStates: state.hintStates,
        registeredHints: state.registeredHints,
      }),
    }
  )
);