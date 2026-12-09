-- TechQuest Initial Database Schema - Part 2: Progression & Lives
-- Version: 1.0.0

-- ============================================================================
-- PROGRESSION SYSTEM
-- ============================================================================

-- User progression per subject (wallet, level, total XP)
CREATE TABLE public.user_progressions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    wallet JSONB NOT NULL DEFAULT '{
        "xp": 0,
        "hint_tokens": 3,
        "continue_tokens": 1,
        "skill_points": 0
    }'::jsonb,
    total_xp BIGINT NOT NULL DEFAULT 0,
    current_level INTEGER NOT NULL DEFAULT 1,
    streak_days INTEGER NOT NULL DEFAULT 0,
    last_streak_at DATE,
    version INTEGER NOT NULL DEFAULT 1,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, subject_id)
);

CREATE INDEX idx_user_progressions_user ON public.user_progressions(user_id);
CREATE INDEX idx_user_progressions_subject ON public.user_progressions(subject_id);

-- Node progress per user
CREATE TABLE public.node_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    node_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('locked', 'available', 'in_progress', 'completed', 'mastered')),
    attempts INTEGER NOT NULL DEFAULT 0,
    best_score INTEGER NOT NULL DEFAULT 0,
    lives_lost INTEGER NOT NULL DEFAULT 0,
    hints_used INTEGER NOT NULL DEFAULT 0,
    time_spent_seconds BIGINT NOT NULL DEFAULT 0,
    completed_at TIMESTAMPTZ,
    mastery_level TEXT NOT NULL DEFAULT 'none' CHECK (mastery_level IN ('none', 'basic', 'proficient', 'mastered')),
    version INTEGER NOT NULL DEFAULT 1,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, subject_id, node_id)
);

CREATE INDEX idx_node_progress_user_subject ON public.node_progress(user_id, subject_id);
CREATE INDEX idx_node_progress_status ON public.node_progress(status);

-- ============================================================================
-- LIVES SYSTEM
-- ============================================================================

-- Lives configuration per subject
CREATE TABLE public.lives_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject_id UUID UNIQUE NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    initial_lives INTEGER NOT NULL DEFAULT 5,
    max_lives INTEGER NOT NULL DEFAULT 5,
    continue_token_cost INTEGER NOT NULL DEFAULT 100,
    auto_earn_enabled BOOLEAN NOT NULL DEFAULT true,
    auto_earn_interval_minutes INTEGER NOT NULL DEFAULT 30,
    auto_earn_amount INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User lives state per subject
CREATE TABLE public.user_lives (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    current_lives INTEGER NOT NULL DEFAULT 5,
    max_lives INTEGER NOT NULL DEFAULT 5,
    total_lives_lost BIGINT NOT NULL DEFAULT 0,
    total_lives_earned BIGINT NOT NULL DEFAULT 0,
    continues_used BIGINT NOT NULL DEFAULT 0,
    last_auto_earn_at TIMESTAMPTZ,
    version INTEGER NOT NULL DEFAULT 1,
    last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, subject_id)
);

CREATE INDEX idx_user_lives_user_subject ON public.user_lives(user_id, subject_id);