-- TechQuest Initial Database Schema - Part 3: Hints, Sessions, Achievements
-- Version: 1.0.0

-- ============================================================================
-- HINTS SYSTEM
-- ============================================================================

-- Hint definitions per node (3 tiers)
CREATE TABLE public.hint_definitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    node_id TEXT NOT NULL,
    tier INTEGER NOT NULL CHECK (tier BETWEEN 1 AND 3),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    token_cost INTEGER NOT NULL DEFAULT 10,
    unlock_condition JSONB,
    is_auto_unlock BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(subject_id, node_id, tier)
);

CREATE INDEX idx_hint_definitions_node ON public.hint_definitions(subject_id, node_id);

-- User hint state
CREATE TABLE public.user_hints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    node_id TEXT NOT NULL,
    tier INTEGER NOT NULL CHECK (tier BETWEEN 1 AND 3),
    is_unlocked BOOLEAN NOT NULL DEFAULT false,
    unlocked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, subject_id, node_id, tier)
);

CREATE INDEX idx_user_hints_user_subject ON public.user_hints(user_id, subject_id);

-- ============================================================================
-- SESSIONS & AUTO-SAVE
-- ============================================================================

-- Game sessions (auto-save, versioned state, conflict resolution)
CREATE TABLE public.game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    session_data JSONB NOT NULL,
    progression_state JSONB NOT NULL,
    lives_state JSONB,
    hints_state JSONB,
    current_node_id TEXT,
    current_node_type TEXT,
    time_spent_seconds BIGINT NOT NULL DEFAULT 0,
    save_reason TEXT NOT NULL DEFAULT 'auto' CHECK (save_reason IN ('auto', 'manual', 'node_complete', 'level_up', 'game_over', 'app_background', 'app_close')),
    is_checkpoint BOOLEAN NOT NULL DEFAULT false,
    parent_session_id UUID REFERENCES public.game_sessions(id),
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_game_sessions_user_subject ON public.game_sessions(user_id, subject_id);
CREATE INDEX idx_game_sessions_parent ON public.game_sessions(parent_session_id);
CREATE INDEX idx_game_sessions_created ON public.game_sessions(created_at DESC);

-- ============================================================================
-- ACHIEVEMENTS
-- ============================================================================

CREATE TABLE public.achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    category TEXT NOT NULL,
    criteria JSONB NOT NULL,
    xp_reward INTEGER NOT NULL DEFAULT 0,
    hint_token_reward INTEGER NOT NULL DEFAULT 0,
    continue_token_reward INTEGER NOT NULL DEFAULT 0,
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.user_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
    unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    progress JSONB NOT NULL DEFAULT '{}'::jsonb,
    UNIQUE(user_id, achievement_id)
);

CREATE INDEX idx_user_achievements_user ON public.user_achievements(user_id);

-- ============================================================================
-- SOCIAL & LEADERBOARDS
-- ============================================================================

CREATE TABLE public.leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    leaderboard_type TEXT NOT NULL CHECK (leaderboard_type IN ('xp', 'level', 'streak', 'nodes_completed', 'boss_battles')),
    score BIGINT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    period_start DATE,
    period_end DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, subject_id, leaderboard_type, period_start, period_end)
);

CREATE INDEX idx_leaderboard_subject_type ON public.leaderboard_entries(subject_id, leaderboard_type, score DESC);