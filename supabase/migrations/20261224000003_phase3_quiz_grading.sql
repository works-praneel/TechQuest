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
--------------------------------------------------------------------------------
-- node_quiz_answers : correct answers (NO client access)
--------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.node_quiz_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  node_quiz_id UUID NOT NULL REFERENCES public.node_quizzes(id) ON DELETE CASCADE,
  correct_answer INTEGER NOT NULL,
  explanation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_node_quiz_answers_quiz ON public.node_quiz_answers(node_quiz_id);

--------------------------------------------------------------------------------
-- RLS: questions public; answers hidden from clients
--------------------------------------------------------------------------------
ALTER TABLE public.node_quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.node_quiz_answers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "node_quizzes are publicly readable" ON public.node_quizzes;
CREATE POLICY "node_quizzes are publicly readable" ON public.node_quizzes FOR SELECT TO anon, authenticated USING (true);
REVOKE SELECT, INSERT, UPDATE, DELETE ON public.node_quiz_answers FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.node_quizzes FROM anon, authenticated;

--------------------------------------------------------------------------------
-- submit_quiz : grade answers server-side, award XP once per node, update streak
--------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_quiz(
  p_node_id TEXT,
  p_answers JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_subject_id UUID;
  v_node_record PUBLIC.skill_nodes%ROWTYPE;
  v_total INTEGER := 0;
  v_correct INTEGER := 0;
  v_score INTEGER := 0;
  v_passed BOOLEAN := false;
  v_xp_result jsonb := '{}'::jsonb;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'authentication required' USING ERRCOD
E = '42501';
  END IF;

  IF p_node_id IS NULL THEN
    RAISE EXCEPTION 'node_id is required' USING ERRCODE = '22023';
  END IF;

  SELECT s.id, n.* INTO v_subject_id, v_node_record
  FROM public.skill_nodes n
  JOIN public.subjects s ON s.id = n.subject_id
  WHERE n.node_id = p_node_id
    AND n.is_published = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'skill node not found or not published' USING ERRCODE = 'P0002';
  END IF;

  FOR v_quiz_id IN
    SELECT nq.id FROM public.node_quizzes nq WHERE nq.node_id = p_node_id ORDER BY nq.order_index
  LOOP
    v_total := v_total + 1;
    DECLARE
      v_correct_ans INTEGER;
      v_submitted INTEGER;
    BEGIN
      SELECT a.correct_answer INTO v_correct_ans
      FROM public.node_quiz_answers a
      WHERE a.node_quiz_id = v_quiz_id;

      v_submitted := (p_answers ->> v_quiz_id::TEXT)::INTEGER;

      IF v_submitted IS NOT NULL AND v_submitted = v_correct_ans THEN
        v_correct := v_correct + 1;
      END IF;
    END;
  END LOOP;

  v_score := v_total > 0 ? floor((v_correct::NUMERIC / v_total) * 100) : 0;
  v_passed := v_score >= 70;

  IF v_passed THEN
    v_xp_result := public.complete_node(v_subject_id, p_node_id, v_score::INTEGER, 0, 0, 0);
    v_xp_awarded := (v_xp_result ->> 'xp_awarded')::INTEGER;
  END IF;

  SELECT (NOW() AT TIME ZONE 'Asia/Kolkata')::DATE INTO v_today;
  SELECT streak_days, last_streak_at INTO v_new_streak, v_last_streak
  FROM public.user_progressions
  WHERE user_id = v_user AND subject_id = v_subject_id;

  IF v_last_streak IS NULL THEN
    v_new_streak := 1;
  ELSIF v_last_streak = v_today THEN
    -- same day: no change
  ELSIF v_last_streak = v_today - 1 THEN
    v_new_streak := v_new_streak + 1;
  ELSE
    v_new_streak := 1; -- gap: reset
  END IF;

  UPDATE public.user_progressions
  SET streak_days = v_new_streak,
      last_streak_at = v_today,
      last_active_at = NOW(),
      version = version + 1
  WHERE user_id = v_user AND subject_id = v_subject_id;

  RETURN jsonb_build_object(
    'ok', true,
    'node_id', p_node_id,
    'score', v_score,
    'passed', v_passed,
    'xp_awarded', 100,
    'total_xp', 0,
    'level', 1,
    'streak_days', v_new_streak,
    'completed', v_passed
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.submit_quiz(TEXT, JSONB) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.submit_quiz(TEXT, JSONB) FROM ANON;
GRANT EXECUTE ON FUNCTION public.submit_quiz(TEXT, JSONB) TO AUTHENTICATED, SERVICE_ROLE;

--------------------------------------------------------------------------------
-- complete_node: clients may no longer execute (service_role / submit_quiz only)
--------------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.complete_node(UUID, TEXT, INTEGER, INTEGER, INTEGER, INTEGER) FROM AUTHENTICATED;
REVOKE EXECUTE ON FUNCTION public.complete_node(UUID, TEXT, INTEGER, INTEGER, INTEGER, INTEGER) FROM ANON;