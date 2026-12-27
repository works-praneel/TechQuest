import { useEffect, useState } from 'react';
import { Button, Card } from '@techquest/ui';
import { fetchQuiz, submitQuiz, type QuizQuestion, type QuizResult } from '../lib/progress';

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Display order only: each choice keeps its original index, which the server grades
const shuffleQuiz = (questions: QuizQuestion[]) =>
  shuffle(questions).map((q) => ({
    ...q,
    choices: shuffle(q.options.map((text, index) => ({ text, index }))),
  }));

export function LessonQuiz({ slug, nodeId }: { slug: string; nodeId: string }) {
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<ReturnType<typeof shuffleQuiz> | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchQuiz(slug, nodeId)
      .then((quiz) => {
        if (cancelled) return;
        setSubjectId(quiz.subjectId);
        setQuestions(shuffleQuiz(quiz.questions));
      })
      .catch((err: Error) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [slug, nodeId]);

  const handleSubmit = async () => {
    if (!subjectId) return;
    setBusy(true);
    setError(null);
    try {
      setResult(await submitQuiz(subjectId, nodeId, answers));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const allAnswered = !!questions?.length && questions.every((q) => answers[q.id] !== undefined);

  return (
    <Card className="mb-8 p-6 shadow-sm dark:shadow-xl">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">Module Assessment</h3>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400 mb-3">
          {error}
        </p>
      )}
      {!questions && !error && <p className="text-slate-600 dark:text-slate-400 text-sm">Loading quiz...</p>}
      {questions?.length === 0 && <p className="text-slate-600 dark:text-slate-400 text-sm">Coming soon.</p>}
      {!!questions?.length && (
        <>
          <div className="space-y-4 mb-6">
            {questions.map((q) => (
              <fieldset key={q.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="font-medium text-slate-900 dark:text-slate-200">{q.question}</p>
                {q.choices.map(({ text, index }) => (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={answers[q.id] === index}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [q.id]: index }));
                      setResult(null);
                    }}
                    className={`w-full text-left p-2 rounded-lg border text-sm transition-all ${
                      answers[q.id] === index
                        ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-500/15 dark:text-white'
                        : 'border-slate-200 hover:border-slate-400 text-slate-800 dark:border-slate-800 dark:hover:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {text}
                  </button>
                ))}
              </fieldset>
            ))}
          </div>
          {result && !result.passed && (
            <Button
              variant="outline"
              className="mr-3"
              onClick={() => {
                setQuestions((prev) => prev && shuffleQuiz(prev));
                setAnswers({});
                setResult(null);
              }}
            >
              Try again
            </Button>
          )}
          <Button
            onClick={handleSubmit}
            disabled={!allAnswered || busy}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {busy ? 'Checking...' : 'Submit answers'}
          </Button>
          {result && (
            <p
              role="status"
              className={`mt-3 text-sm font-medium ${
                result.passed ? 'text-green-700 dark:text-green-400' : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {result.passed
                ? `Passed with ${result.score}%. +${result.xp_awarded} XP`
                : `Scored ${result.score}%. You need 70% to pass.`}
            </p>
          )}
        </>
      )}
    </Card>
  );
}
