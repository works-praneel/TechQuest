import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { SkillTreeState, SkillTree, NodeProgress, Wallet, MasteryLevel, NodeStatus, SkillNodeType } from '@techquest/shared';

interface ProgressionState {
  currentSubjectId: string | null;
  skillTree: SkillTree | null;
  skillTreeState: SkillTreeState | null;
  
  setCurrentSubject: (subjectId: string, tree: SkillTree, state: SkillTreeState) => void;
  clearCurrentSubject: () => void;
  updateNodeProgress: (nodeId: string, progress: Partial<NodeProgress>) => void;
  completeNode: (nodeId: string, score: number, livesLost: number, hintsUsed: number, timeSpent: number) => void;
  updateWallet: (wallet: Partial<Wallet>) => void;
  addXp: (amount: number) => void;
  spendHintTokens: (amount: number) => boolean;
  spendContinueTokens: (amount: number) => boolean;
  addSkillPoints: (amount: number) => void;
  awardDailyLogin: (reward: { hintTokens: number; continueTokens: number; skillPoints: number }) => void;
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

const createInitialState = () => ({
  currentSubjectId: null,
  skillTree: null,
  skillTreeState: null,
});

const createActions = (set: any, get: any) => ({
  setCurrentSubject: (subjectId: string, tree: SkillTree, state: SkillTreeState) => set({
    currentSubjectId: subjectId,
    skillTree: tree,
    skillTreeState: state,
  }),

  clearCurrentSubject: () => set({
    currentSubjectId: null,
    skillTree: null,
    skillTreeState: null,
  }),

  updateNodeProgress: (nodeId: string, progress: Partial<NodeProgress>) => set((state: any) => {
    if (!state.skillTreeState) return state;
    
    const currentProgress = state.skillTreeState.node_progress[nodeId] || {
      node_id: nodeId,
      status: NodeStatus.Available,
      attempts: 0,
      best_score: 0,
      lives_lost: 0,
      hints_used: 0,
      time_spent_seconds: 0,
      completed_at: null,
      mastery_level: MasteryLevel.None,
    };

    return {
      skillTreeState: {
        ...state.skillTreeState,
        node_progress: {
          ...state.skillTreeState.node_progress,
          [nodeId]: { ...currentProgress, ...progress },
        },
        version: state.skillTreeState.version + 1,
        last_active: new Date().toISOString(),
      },
    };
  }),
});

export const useProgressionStore = create<ProgressionState>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      ...createActions(set, get),
    }),
    {
      name: 'techquest-progression',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentSubjectId: state.currentSubjectId,
        skillTree: state.skillTree,
        skillTreeState: state.skillTreeState,
      }),
    }
  )
);