-- These tables have an updated_at trigger but no updated_at column,
-- so every UPDATE on them failed (e.g. consume_lives).
alter table public.user_lives   add column if not exists updated_at timestamptz not null default now();
alter table public.user_hints   add column if not exists updated_at timestamptz not null default now();
alter table public.achievements add column if not exists updated_at timestamptz not null default now();
