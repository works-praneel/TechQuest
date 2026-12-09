import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { SkillTreeState, SkillTree, NodeProgress, Wallet } from '@techquest/shared';
import { NodeStatus, MasteryLevel } from '@techquest/shared';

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

type SetState = (partial: ProgressionState | Partial<ProgressionState> | ((state: ProgressionState) => ProgressionState | Partial<ProgressionState>)) => void;
type GetState = () => ProgressionState;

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

const setCurrentSubject = (set: SetState) => (subjectId: string, tree: SkillTree, state: SkillTreeState) => set({
  currentSubjectId: subjectId,
  skillTree: tree,
  skillTreeState: state,
});

const clearCurrentSubject = (set: SetState) => () => set({
  currentSubjectId: null,
  skillTree: null,
  skillTreeState: null,
});

const updateNodeProgress = (set: SetState) => (nodeId: string, progress: Partial<NodeProgress>) => set((state: ProgressionState) => {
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
});
const completeNode = (set: SetState) => (nodeId: string, score: number, livesLost: number, hintsUsed: number, timeSpent: number) => set((state: ProgressionState) => {
  if (!state.skillTreeState || !state.skillTree) return state;

  const node = state.skillTree.nodes[nodeId];
  if (!node) return state;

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

  const newAttempts = currentProgress.attempts + 1;
  const newBestScore = Math.max(currentProgress.best_score, score);
  const newLivesLost = currentProgress.lives_lost + livesLost;
  const newHintsUsed = currentProgress.hints_used + hintsUsed;
  const newTimeSpent = currentProgress.time_spent_seconds + timeSpent;

  let newStatus = currentProgress.status;
  let newMasteryLevel = currentProgress.mastery_level;
  let completedAt = currentProgress.completed_at;
  let xpEarned = 0;
  const walletUpdates: Partial<Wallet> = {};

  if (score >= 70) {
    newStatus = NodeStatus.Completed;
    completedAt = new Date().toISOString();
    xpEarned = node.xp_reward;
    walletUpdates.xp = (state.skillTreeState?.wallet.xp || 0) + xpEarned;

    Object.entries(node.currency_rewards).forEach(([currency, amount]) => {
      walletUpdates[currency as keyof Wallet] = ((state.skillTreeState?.wallet[currency as keyof Wallet] || 0) + amount);
    });

    if (score === 100 && hintsUsed === 0 && livesLost === 0) {
      newMasteryLevel = MasteryLevel.Mastered;
      newStatus = NodeStatus.Mastered;
    } else if (score >= 90 && hintsUsed <= 1) {
      newMasteryLevel = MasteryLevel.Proficient;
    } else {
      newMasteryLevel = MasteryLevel.Basic;
    }
  }

  const newTotalXp = (state.skillTreeState?.total_xp || 0) + xpEarned;
  const newLevel = calculateLevel(newTotalXp);

  return {
    skillTreeState: {
      ...state.skillTreeState!,
      node_progress: {
        ...state.skillTreeState!.node_progress,
        [nodeId]: {
          ...currentProgress,
          attempts: newAttempts,
          best_score: newBestScore,
          lives_lost: newLivesLost,
          hints_used: newHintsUsed,
          time_spent_seconds: newTimeSpent,
          status: newStatus,
          mastery_level: newMasteryLevel,
          completed_at: completedAt,
        },
      },
      wallet: { ...state.skillTreeState!.wallet, ...walletUpdates },
      total_xp: newTotalXp,
      current_level: newLevel,
      version: state.skillTreeState!.version + 1,
      last_active: new Date().toISOString(),
    },
  };
});
const updateWallet = (set: SetState) => (wallet: Partial<Wallet>) => set((state: ProgressionState) => {
  if (!state.skillTreeState) return state;
  return {
    skillTreeState: {
      ...state.skillTreeState,
      wallet: { ...state.skillTreeState.wallet, ...wallet },
      version: state.skillTreeState.version + 1,
      last_active: new Date().toISOString(),
    },
  };
});

const addXp = (set: SetState) => (amount: number) => set((state: ProgressionState) => {
  if (!state.skillTreeState) return state;
  const newTotalXp = state.skillTreeState.total_xp + amount;
  const newLevel = calculateLevel(newTotalXp);
  return {
    skillTreeState: {
      ...state.skillTreeState,
      wallet: { ...state.skillTreeState.wallet, xp: state.skillTreeState.wallet.xp + amount },
      total_xp: newTotalXp,
      current_level: newLevel,
      version: state.skillTreeState.version + 1,
      last_active: new Date().toISOString(),
    },
  };
});

const spendHintTokens = (set: SetState, get: GetState) => (amount: number) => {
  const state = get();
  if (!state.skillTreeState || state.skillTreeState.wallet.hint_tokens < amount) return false;
  set({
    skillTreeState: {
      ...state.skillTreeState!,
      wallet: { ...state.skillTreeState!.wallet, hint_tokens: state.skillTreeState!.wallet.hint_tokens - amount },
      version: state.skillTreeState!.version + 1,
      last_active: new Date().toISOString(),
    },
  });
  return true;
};

const spendContinueTokens = (set: SetState, get: GetState) => (amount: number) => {
  const state = get();
  if (!state.skillTreeState || state.skillTreeState.wallet.continue_tokens < amount) return false;
  set({
    skillTreeState: {
      ...state.skillTreeState!,
      wallet: { ...state.skillTreeState!.wallet, continue_tokens: state.skillTreeState!.wallet.continue_tokens - amount },
      version: state.skillTreeState!.version + 1,
      last_active: new Date().toISOString(),
    },
  });
  return true;
};

const addSkillPoints = (set: SetState) => (amount: number) => set((state: ProgressionState) => {
  if (!state.skillTreeState) return state;
  return {
    skillTreeState: {
      ...state.skillTreeState,
      wallet: { ...state.skillTreeState.wallet, skill_points: state.skillTreeState.wallet.skill_points + amount },
      version: state.skillTreeState.version + 1,
      last_active: new Date().toISOString(),
    },
  };
});

const awardDailyLogin = (set: SetState) => (reward: { hintTokens: number; continueTokens: number; skillPoints: number }) => set((state: ProgressionState) => {
  if (!state.skillTreeState) return state;
  return {
    skillTreeState: {
      ...state.skillTreeState,
      wallet: {
        ...state.skillTreeState.wallet,
        hint_tokens: state.skillTreeState.wallet.hint_tokens + reward.hintTokens,
        continue_tokens: state.skillTreeState.wallet.continue_tokens + reward.continueTokens,
        skill_points: state.skillTreeState.wallet.skill_points + reward.skillPoints,
      },
      streak_days: state.skillTreeState.streak_days + 1,
      version: state.skillTreeState.version + 1,
      last_active: new Date().toISOString(),
    },
  };
});

export const useProgressionStore = create<ProgressionState>()(
  persist(
    (set, get) => ({
      ...createInitialState(),
      setCurrentSubject: setCurrentSubject(set),
      clearCurrentSubject: clearCurrentSubject(set),
      updateNodeProgress: updateNodeProgress(set),
      completeNode: completeNode(set),
      updateWallet: updateWallet(set),
      addXp: addXp(set),
      spendHintTokens: spendHintTokens(set, get),
      spendContinueTokens: spendContinueTokens(set, get),
      addSkillPoints: addSkillPoints(set),
      awardDailyLogin: awardDailyLogin(set),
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