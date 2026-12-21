// TechQuest Payment Module - Shared Types and Utilities
export type SubscriptionTier = 'free' | 'pro' | 'team';
export type SubscriptionStatus = 'inactive' | 'active' | 'trialing' | 'canceled' | 'past_due' | 'unpaid' | 'cancelled';

export function canAccessFeature(tier: SubscriptionTier, feature: string): boolean {
  const freeFeatures = new Set(['core_subjects', 'basic_lessons', 'limited_saves']);
  const proFeatures = new Set(['all_subjects', 'all_game_modes', 'unlimited_saves', 'boss_battles', 'progress_tracking', ...Array.from(freeFeatures)]);
  
  if (feature === 'all_subjects' && tier === 'free') return false;
  if (feature === 'all_subjects' && ['pro', 'team'].includes(tier)) return true;
  if (feature === 'all_game_modes' && tier === 'free') return false;
  if (feature === 'all_game_modes' && ['pro', 'team'].includes(tier)) return true;
  if (feature === 'unlimited_saves' && tier === 'free') return false;
  if (feature === 'unlimited_saves' && ['pro', 'team'].includes(tier)) return true;
  if (feature === 'boss_battles' && tier === 'free') return false;
  if (feature === 'boss_battles' && ['pro', 'team'].includes(tier)) return true;
  if (feature === 'progress_tracking' && tier === 'free') return false;
  
  return true;
}

export function getFeaturesForTier(tier: SubscriptionTier): string[] {
  switch (tier) {
    case 'free': return ['core_subjects', 'basic_lessons', 'limited_saves'];
    case 'pro': return ['all_subjects', 'all_game_modes', 'unlimited_saves', 'boss_battles', 'progress_tracking', 'core_subjects', 'basic_lessons', 'limited_saves'];
    case 'team': return ['all_pro_features', 'team_dashboard', 'admin_controls', 'priority_support', 'all_subjects', 'all_game_modes', 'unlimited_saves', 'boss_battles', 'progress_tracking', 'core_subjects', 'basic_lessons', 'limited_saves'];
  }
}

export function isSubscriptionActive(status: SubscriptionStatus): boolean {
  return ['trialing', 'active'].includes(status);
}
