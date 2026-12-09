-- TechQuest Initial Database Schema - Part 1: Core Tables
-- Version: 1.0.0

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- USERS & AUTHENTICATION
-- ============================================================================

-- User profiles (extends auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL CHECK (char_length(username) >= 3 AND char_length(username) <= 30),
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    preferences JSONB NOT NULL DEFAULT '{
        "theme": "system",
        "language": "en",
        "sound_enabled": true,
        "music_enabled": true,
        "auto_save_enabled": true,
        "hint_tokens_notifications": true,
        "streak_reminders": true,
        "analytics_opt_in": false
    }'::jsonb,
    auth_provider TEXT NOT NULL DEFAULT 'email' CHECK (auth_provider IN ('email', 'github', 'google', 'microsoft', 'discord')),
    mfa_enabled BOOLEAN NOT NULL DEFAULT false,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_profiles_username ON public.profiles(username);

-- ============================================================================
-- SUBJECTS & CONTENT
-- ============================================================================

CREATE TABLE public.subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    color_gradient TEXT,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    estimated_hours INTEGER,
    nodes_count INTEGER DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT false,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE public.skill_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    node_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    content_type TEXT NOT NULL CHECK (content_type IN ('lesson', 'challenge', 'project', 'quiz', 'boss_battle')),
    content_data JSONB,
    xp_reward INTEGER NOT NULL DEFAULT 100,
    currency_rewards JSONB NOT NULL DEFAULT '{}'::jsonb,
    prerequisites TEXT[] NOT NULL DEFAULT '{}',
    position_x REAL NOT NULL DEFAULT 0,
    position_y REAL NOT NULL DEFAULT 0,
    difficulty INTEGER NOT NULL DEFAULT 1 CHECK (difficulty BETWEEN 1 AND 5),
    estimated_minutes INTEGER,
    is_published BOOLEAN NOT NULL DEFAULT true,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(subject_id, node_id)
);

CREATE INDEX idx_skill_nodes_subject ON public.skill_nodes(subject_id);
CREATE INDEX idx_skill_nodes_prerequisites ON public.skill_nodes USING GIN(prerequisites);

