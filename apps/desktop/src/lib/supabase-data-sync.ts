import { getProfile, upsertProfile, getUserProgression, upsertUserProgression, getNodeProgress, upsertNodeProgress, getUserLives, upsertUserLives, getUserHints, upsertUserHint, getGameSessions, createGameSession, updateGameSession, getUserAchievements } from './supabase-data';
import { useAuthStore } from '../store/authStore';
import { useProgressionStore } from '../store/progressionStore';
import { useLivesStore } from '../store/livesStore';
import { useHintsStore } from '../store/hintsStore';
import { useSessionStore } from '../store/sessionStore';
import type { Wallet, NodeProgress } from '@techquest/shared';
import type { Json } from '@techquest/shared';

export const syncProfile = async (userId: string) => {
  const store = useAuthStore.getState();
  const user = store.user;
  if (!user) return;

  const { data: remoteProfile } = await getProfile(userId);
  const preferences = user.preferences as unknown as Record<string, unknown>;
  const remotePrefs = (remoteProfile?.preferences || {}) as Record<string, unknown>;
  const mergedPreferences = { ...remotePrefs, ...preferences };

  const { error } = await upsertProfile({
    id: userId,
    username: user.username,
    display_name: user.username,
    avatar_url: user.avatar_url || null,
    preferences: mergedPreferences as Json,
    auth_provider: user.auth_provider,
    mfa_enabled: user.mfa_enabled,
    last_login_at: new Date().toISOString(),
  });
  if (error) throw error;

  if (remoteProfile) {
    store.updateUser({ ...user, preferences: mergedPreferences as unknown as typeof user.preferences });
  }
};

export const syncProgression = async (userId: string, subjectId: string) => {
  const store = useProgressionStore.getState();
  const skillTreeState = store.skillTreeState;
  if (!skillTreeState) return;

  const { data: remoteProgression } = await getUserProgression(userId, subjectId);
  const remoteWallet = (remoteProgression?.wallet || {}) as Partial<Wallet>;
  const mergedWallet: Wallet = {
    xp: Math.max(remoteWallet.xp || 0, skillTreeState.wallet.xp),
    hint_tokens: Math.max(remoteWallet.hint_tokens || 0, skillTreeState.wallet.hint_tokens),
    continue_tokens: Math.max(remoteWallet.continue_tokens || 0, skillTreeState.wallet.continue_tokens),
    skill_points: Math.max(remoteWallet.skill_points || 0, skillTreeState.wallet.skill_points),
  };
  const mergedTotalXp = Math.max(remoteProgression?.total_xp || 0, skillTreeState.total_xp);
  const mergedLevel = Math.max(remoteProgression?.current_level || 1, skillTreeState.current_level);

  const { error } = await upsertUserProgression({
    user_id: userId,
    subject_id: subjectId,
    wallet: mergedWallet as unknown as Json,
    total_xp: mergedTotalXp,
    current_level: mergedLevel,
    streak_days: Math.max(remoteProgression?.streak_days || 0, skillTreeState.streak_days),
    last_active_at: new Date().toISOString(),
    version: (remoteProgression?.version || 0) + 1,
  });
  if (error) throw error;

  if (remoteProgression && remoteProgression.last_active_at > (skillTreeState.last_active || '')) {
    store.setCurrentSubject(subjectId, store.skillTree!, {
      ...skillTreeState,
      wallet: mergedWallet,
      total_xp: mergedTotalXp,
      current_level: mergedLevel,
      version: remoteProgression.version + 1,
    });
  }
};

export const syncNodeProgress = async (userId: string, subjectId: string) => {
  const store = useProgressionStore.getState();
  const localProgress = store.skillTreeState?.node_progress || {};

  const { data: remoteProgress } = await getNodeProgress(userId, subjectId);
  const mergedProgress: Record<string, Partial<NodeProgress>> = { ...localProgress };

  if (remoteProgress) {
    for (const rp of remoteProgress) {
      const local = localProgress[rp.node_id];
      if (!local || rp.status === 'mastered') {
        mergedProgress[rp.node_id] = {
          node_id: rp.node_id,
          status: rp.status as NodeProgress['status'],
          attempts: rp.attempts,
          best_score: rp.best_score,
          lives_lost: rp.lives_lost,
          hints_used: rp.hints_used,
          time_spent_seconds: rp.time_spent_seconds,
          completed_at: rp.completed_at || undefined,
          mastery_level: rp.mastery_level as NodeProgress['mastery_level'],
        };
      }
    }
  }

  for (const progress of Object.values(mergedProgress)) {
    if (!progress.node_id) continue;
    const remote = remoteProgress?.find((r) => r.node_id === progress.node_id);
    const { error } = await upsertNodeProgress({
      user_id: userId,
      subject_id: subjectId,
      node_id: progress.node_id,
      status: progress.status || 'locked',
      attempts: progress.attempts || 0,
      best_score: progress.best_score || 0,
      lives_lost: progress.lives_lost || 0,
      hints_used: progress.hints_used || 0,
      time_spent_seconds: progress.time_spent_seconds || 0,
      completed_at: progress.completed_at || null,
      mastery_level: (progress.mastery_level as unknown as string) || 'none',
      version: (remote?.version || 0) + 1,
      last_active_at: new Date().toISOString(),
    });
    if (error) throw error;
  }
};

export const syncLives = async (userId: string, subjectId: string) => {
  const store = useLivesStore.getState();
  const localLives = store.currentLives;
  if (!localLives) return;

  const { data: remoteLives } = await getUserLives(userId, subjectId);

  const mergedLives = {
    current_lives: Math.max(remoteLives?.current_lives || 0, localLives.current_lives),
    max_lives: Math.max(remoteLives?.max_lives || 0, localLives.max_lives),
    total_lives_lost: Math.max(remoteLives?.total_lives_lost || 0, localLives.total_lives_lost),
    total_lives_earned: Math.max(remoteLives?.total_lives_earned || 0, localLives.total_lives_earned),
    continues_used: Math.max(remoteLives?.continues_used || 0, localLives.continues_used),
  };

  const { error } = await upsertUserLives({
    user_id: userId,
    subject_id: subjectId,
    ...mergedLives,
    version: (remoteLives?.version || 0) + 1,
    last_updated_at: new Date().toISOString(),
  });
  if (error) throw error;
};

export const syncHints = async (userId: string, subjectId: string) => {
  const store = useHintsStore.getState();
  const localHints = store.hintStates;
  if (!localHints) return;

  const { data: remoteHints } = await getUserHints(userId, subjectId);
  const remoteMap = new Map<string, boolean>();
  if (remoteHints) {
    for (const rh of remoteHints) {
      remoteMap.set(`${rh.node_id}-${rh.tier}`, rh.is_unlocked);
    }
  }

  for (const [nodeId, hintState] of Object.entries(localHints)) {
    for (const tier of hintState.unlocked_tiers) {
      const key = `${nodeId}-${tier}`;
      const isRemoteUnlocked = remoteMap.get(key) || false;
      const { error } = await upsertUserHint({
        user_id: userId,
        subject_id: subjectId,
        node_id: nodeId,
        tier: Number(tier),
        is_unlocked: true,
        unlocked_at: isRemoteUnlocked ? null : new Date().toISOString(),
      });
      if (error) throw error;
    }
  }
};

export const syncSessions = async (userId: string, subjectId: string) => {
  const store = useSessionStore.getState();
  const localSession = store.currentSession;
  if (!localSession) return;

  const { data: remoteSessions } = await getGameSessions(userId, subjectId, 1);

  if (remoteSessions && remoteSessions.length > 0) {
    const latestRemote = remoteSessions[0];
    if (new Date(localSession.updated_at) > new Date(latestRemote.updated_at)) {
      const { error } = await updateGameSession(latestRemote.id, {
        session_data: { total_time_seconds: localSession.total_time_seconds },
        progression_state: localSession.progression_state,
        lives_state: localSession.lives_state,
        hints_state: localSession.hints_state,
        current_node_id: localSession.current_node_id,
        current_node_type: null,
        time_spent_seconds: localSession.total_time_seconds,
        version: latestRemote.version + 1,
      });
      if (error) throw error;
    }
  } else {
    const { error } = await createGameSession({
      user_id: userId,
      subject_id: subjectId,
      session_data: { total_time_seconds: localSession.total_time_seconds },
      progression_state: localSession.progression_state,
      lives_state: localSession.lives_state,
      hints_state: localSession.hints_state,
      current_node_id: localSession.current_node_id,
      current_node_type: null,
      time_spent_seconds: localSession.total_time_seconds,
      save_reason: 'auto',
    });
    if (error) throw error;
  }
};

export const syncAchievements = async (userId: string) => {
  const { data } = await getUserAchievements(userId);
  if (data) {
    // Achievements synced from remote
  }
};