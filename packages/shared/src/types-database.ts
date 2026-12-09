export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface TableDef<TRow, TInsert = TRow, TUpdate = TRow> {
  Row: TRow;
  Insert: TInsert;
  Update: TUpdate;
}

export interface ProfileRow {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  preferences: Json;
  auth_provider: string;
  mfa_enabled: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProfileInsert {
  id: string;
  username: string;
  display_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  preferences?: Json;
  auth_provider: string;
  mfa_enabled: boolean;
  last_login_at?: string | null;
}

export interface ProfileUpdate {
  id?: string;
  username?: string;
  display_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  preferences?: Json;
  auth_provider?: string;
  mfa_enabled?: boolean;
  last_login_at?: string | null;
}

export interface SubjectRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  color_gradient: string | null;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimated_hours: number | null;
  nodes_count: number;
  is_published: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface SkillNodeRow {
  id: string;
  subject_id: string;
  node_id: string;
  title: string;
  description: string | null;
  content_type: string;
  content_data: Json;
  xp_reward: number;
  currency_rewards: Json;
  prerequisites: string[];
  position_x: number;
  position_y: number;
  difficulty: number;
  estimated_minutes: number | null;
  is_published: boolean;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface UserProgressionRow {
  id: string;
  user_id: string;
  subject_id: string;
  wallet: Json;
  total_xp: number;
  current_level: number;
  streak_days: number;
  last_streak_at: string | null;
  version: number;
  last_active_at: string;
  created_at: string;
  updated_at: string;
}

export interface UserProgressionInsert {
  user_id: string;
  subject_id: string;
  wallet: Json;
  total_xp?: number;
  current_level?: number;
  streak_days?: number;
  last_streak_at?: string | null;
  version?: number;
  last_active_at?: string;
}

export interface UserProgressionUpdate {
  user_id?: string;
  subject_id?: string;
  wallet?: Json;
  total_xp?: number;
  current_level?: number;
  streak_days?: number;
  last_streak_at?: string | null;
  version?: number;
  last_active_at?: string;
}

export interface NodeProgressRow {
  id: string;
  user_id: string;
  subject_id: string;
  node_id: string;
  status: string;
  attempts: number;
  best_score: number;
  lives_lost: number;
  hints_used: number;
  time_spent_seconds: number;
  completed_at: string | null;
  mastery_level: string;
  version: number;
  last_active_at: string;
  created_at: string;
  updated_at: string;
}

export interface NodeProgressInsert {
  user_id: string;
  subject_id: string;
  node_id: string;
  status?: string;
  attempts?: number;
  best_score?: number;
  lives_lost?: number;
  hints_used?: number;
  time_spent_seconds?: number;
  completed_at?: string | null;
  mastery_level?: string;
  version?: number;
  last_active_at?: string;
}

export interface NodeProgressUpdate {
  user_id?: string;
  subject_id?: string;
  node_id?: string;
  status?: string;
  attempts?: number;
  best_score?: number;
  lives_lost?: number;
  hints_used?: number;
  time_spent_seconds?: number;
  completed_at?: string | null;
  mastery_level?: string;
  version?: number;
  last_active_at?: string;
}
export interface LivesConfigRow {
  id: string;
  subject_id: string;
  initial_lives: number;
  max_lives: number;
  continue_token_cost: number;
  auto_earn_enabled: boolean;
  auto_earn_interval_minutes: number;
  auto_earn_amount: number;
  created_at: string;
  updated_at: string;
}

export interface UserLivesRow {
  id: string;
  user_id: string;
  subject_id: string;
  current_lives: number;
  max_lives: number;
  total_lives_lost: number;
  total_lives_earned: number;
  continues_used: number;
  last_auto_earn_at: string | null;
  version: number;
  last_updated_at: string;
  created_at: string;
}

export interface UserLivesInsert {
  user_id: string;
  subject_id: string;
  current_lives?: number;
  max_lives?: number;
  total_lives_lost?: number;
  total_lives_earned?: number;
  continues_used?: number;
  last_auto_earn_at?: string | null;
  version?: number;
  last_updated_at?: string;
}

export interface UserLivesUpdate {
  user_id?: string;
  subject_id?: string;
  current_lives?: number;
  max_lives?: number;
  total_lives_lost?: number;
  total_lives_earned?: number;
  continues_used?: number;
  last_auto_earn_at?: string | null;
  version?: number;
  last_updated_at?: string;
}

export interface HintDefinitionRow {
  id: string;
  subject_id: string;
  node_id: string;
  tier: number;
  content: string;
  cost: number;
  created_at: string;
}

export interface UserHintRow {
  id: string;
  user_id: string;
  subject_id: string;
  node_id: string;
  tier: number;
  is_unlocked: boolean;
  unlocked_at: string | null;
  created_at: string;
}

export interface UserHintInsert {
  user_id: string;
  subject_id: string;
  node_id: string;
  tier: number;
  is_unlocked?: boolean;
  unlocked_at?: string | null;
}

export interface UserHintUpdate {
  user_id?: string;
  subject_id?: string;
  node_id?: string;
  tier?: number;
  is_unlocked?: boolean;
  unlocked_at?: string | null;
}

export interface GameSessionRow {
  id: string;
  user_id: string;
  subject_id: string;
  session_data: Json;
  progression_state: Json;
  lives_state: Json | null;
  hints_state: Json | null;
  current_node_id: string | null;
  current_node_type: string | null;
  time_spent_seconds: number;
  save_reason: string;
  is_checkpoint: boolean;
  parent_session_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface GameSessionInsert {
  user_id: string;
  subject_id: string;
  session_data: Json;
  progression_state: Json;
  lives_state?: Json | null;
  hints_state?: Json | null;
  current_node_id?: string | null;
  current_node_type?: string | null;
  time_spent_seconds?: number;
  save_reason?: string;
  is_checkpoint?: boolean;
  parent_session_id?: string | null;
  version?: number;
}

export interface GameSessionUpdate {
  session_data?: Json;
  progression_state?: Json;
  lives_state?: Json | null;
  hints_state?: Json | null;
  current_node_id?: string | null;
  current_node_type?: string | null;
  time_spent_seconds?: number;
  save_reason?: string;
  is_checkpoint?: boolean;
  parent_session_id?: string | null;
  version?: number;
}

export interface AchievementRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  tier: string;
  badge_icon: string;
  criteria: Json;
  reward_tokens: number;
  reward_xp: number;
  is_active: boolean;
  created_at: string;
}

export interface UserAchievementRow {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  progress: number;
}

export interface LeaderboardEntryRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  leaderboard_type: string;
  score: number;
  rank: number | null;
  period_start: string;
  period_end: string;
  updated_at: string;
}

export interface Database {
  public: {
    Tables: {
      profiles: TableDef<ProfileRow, ProfileInsert, ProfileUpdate>;
      subjects: TableDef<SubjectRow>;
      skill_nodes: TableDef<SkillNodeRow>;
      user_progressions: TableDef<UserProgressionRow, UserProgressionInsert, UserProgressionUpdate>;
      node_progress: TableDef<NodeProgressRow, NodeProgressInsert, NodeProgressUpdate>;
      lives_configs: TableDef<LivesConfigRow>;
      user_lives: TableDef<UserLivesRow, UserLivesInsert, UserLivesUpdate>;
      hint_definitions: TableDef<HintDefinitionRow>;
      user_hints: TableDef<UserHintRow, UserHintInsert, UserHintUpdate>;
      game_sessions: TableDef<GameSessionRow, GameSessionInsert, GameSessionUpdate>;
      achievements: TableDef<AchievementRow>;
      user_achievements: TableDef<UserAchievementRow>;
      leaderboard_entries: TableDef<LeaderboardEntryRow>;
    };
    Views: {
      [key: string]: {
        Row: Record<string, unknown>;
      };
    };
    Functions: {
      [key: string]: {
        Args: Record<string, unknown>;
        Returns: unknown;
      };
    };
    Enums: {
      [key: string]: string;
    };
    CompositeTypes: {
      [key: string]: unknown;
    };
  };
}


