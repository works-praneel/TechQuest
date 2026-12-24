--------------------------------------------------------------------------------
-- node_quizzes : questions only (clients may read)
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.node_quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  node_id TEXT NOT NULL,
  question TEXT NOT NULL,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  points INTEGER NOT NULL DEFAULT 1,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_node_quizzes_node ON public.node_quizzes(node_id);
CREATE UNIQUE INDEX IF NOT EXISTS uq_node_quizzes_node_order ON public.node_quizzes(node_id, order_index);