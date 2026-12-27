import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import { useAuthStore } from '../store/authStore';

// Progress is always read from the database; nothing here is persisted locally.

export interface SubjectProgress {
  slug: string;
  name: string;
  totalXp: number;
  completed: string[]; // node_id values
}

export interface ProgressSummary {
  totalXp: number;
  level: number;
  streakDays: number;
  completedCount: number;
  subjects: SubjectProgress[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
}

export interface QuizResult {
  score: number;
  passed: boolean;
  xp_awarded: number;
  total_xp: number | null;
  level: number | null;
  streak_days: number | null;
}

const PROGRESS_CHANGED = 'techquest:progress-changed';

// Same curve as private.level_for_xp in the database
export const levelForXp = (totalXp: number): number => {
  let level = 1;
  let required = 100;
  let spent = 0;
  while (spent + required <= totalXp) {
    spent += required;
    level += 1;
    required = Math.floor(100 * Math.pow(level, 1.5));
  }
  return level;
};

// How far into the current level this XP total is, 0-99
export const levelPercent = (totalXp: number): number => {
  const level = levelForXp(totalXp);
  let start = 0;
  for (let l = 1; l < level; l += 1) start += l === 1 ? 100 : Math.floor(100 * Math.pow(l, 1.5));
  const size = level === 1 ? 100 : Math.floor(100 * Math.pow(level, 1.5));
  return Math.floor(((totalXp - start) / size) * 100);
};

const istDate = (offsetDays = 0): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
    new Date(Date.now() + offsetDays * 86_400_000)
  );

export async function fetchProgress(): Promise<ProgressSummary> {
  const [subjects, progressions, nodes] = await Promise.all([
    supabase.from('subjects').select('id, slug, name'),
    supabase.from('user_progressions').select('subject_id, total_xp, streak_days, last_streak_at'),
    supabase.from('node_progress').select('subject_id, node_id').not('completed_at', 'is', null),
  ]);
  const error = subjects.error ?? progressions.error ?? nodes.error;
  if (error) throw new Error(error.message);

  const active = [istDate(), istDate(-1)];
  const rows = (progressions.data ?? []).map((p) => {
    const subject = (subjects.data ?? []).find((s) => s.id === p.subject_id);
    return {
      slug: String(subject?.slug ?? ''),
      name: String(subject?.name ?? 'Unknown subject'),
      totalXp: Number(p.total_xp),
      completed: (nodes.data ?? [])
        .filter((n) => n.subject_id === p.subject_id)
        .map((n) => String(n.node_id)),
      // a streak counts only if it was extended today or yesterday
      streak: active.includes(p.last_streak_at) ? Number(p.streak_days) : 0,
    };
  });
  const totalXp = rows.reduce((sum, r) => sum + r.totalXp, 0);

  return {
    totalXp,
    level: levelForXp(totalXp),
    streakDays: Math.max(0, ...rows.map((r) => r.streak)),
    completedCount: rows.reduce((sum, r) => sum + r.completed.length, 0),
    subjects: rows.map(({ slug, name, totalXp: xp, completed }) => ({
      slug,
      name,
      totalXp: xp,
      completed,
    })),
  };
}

export async function fetchQuiz(slug: string, nodeId: string) {
  const subject = await supabase.from('subjects').select('id').eq('slug', slug).maybeSingle();
  if (subject.error) throw new Error(subject.error.message);
  if (!subject.data) return { subjectId: null, questions: [] as QuizQuestion[] };

  const quiz = await supabase
    .from('node_quizzes')
    .select('id, question, options')
    .eq('subject_id', subject.data.id)
    .eq('node_id', nodeId)
    .order('order_index');
  if (quiz.error) throw new Error(quiz.error.message);

  return {
    subjectId: String(subject.data.id),
    questions: (quiz.data ?? []) as QuizQuestion[],
  };
}

export async function submitQuiz(
  subjectId: string,
  nodeId: string,
  answers: Record<string, number>
): Promise<QuizResult> {
  const { data, error } = await supabase.rpc('submit_quiz', {
    p_subject_id: subjectId,
    p_node_id: nodeId,
    p_answers: answers,
  });
  if (error) throw new Error(error.message);
  window.dispatchEvent(new Event(PROGRESS_CHANGED));
  return data as QuizResult;
}

export function useProgress() {
  const userId = useAuthStore((state) => state.user?.id);
  const [data, setData] = useState<ProgressSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [version, setVersion] = useState(0);

  // Reload wherever progress is shown (for example the sidebar) after a quiz
  useEffect(() => {
    const reload = () => setVersion((v) => v + 1);
    window.addEventListener(PROGRESS_CHANGED, reload);
    return () => window.removeEventListener(PROGRESS_CHANGED, reload);
  }, []);

  useEffect(() => {
    setData(null);
  }, [userId]);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    if (!userId) return;
    fetchProgress()
      .then((result) => !cancelled && setData(result))
      .catch((err: Error) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [userId, version]);

  return { data, error };
}
