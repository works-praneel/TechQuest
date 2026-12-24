import { useEffect, useState } from 'react';
import { Button, Card } from '@techquest/ui';
import { fetchQuiz, submitQuiz, type QuizQuestion, type QuizResult } from '../lib/progress';

export function LessonQuiz({ slug, nodeId }: { slug: string; nodeId: string }) {
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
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
        setQuestions(quiz.questions);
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
    <Card className="bg-slate-900 border-slate-800 mb-8 p-6 shadow-xl">
      <h3 className="text-lg font-semibold mb-3">Module Assessment</h3>
      {error && (
        <p role="alert" className="text-sm text-red-400 mb-3">
          {error}
        </p>
      )}
      {!questions && !error && <p className="text-slate-400 text-sm">Loading quiz...</p>}
      {questions?.length === 0 && <p className="text-slate-400 text-sm">Coming soon.</p>}
      {!!questions?.length && (
        <>
          <div className="space-y-4 mb-6">
            {questions.map((q) => (
              <fieldset key={q.id} className="p-3 rounded-lg border border-slate-700 space-y-2">
                <p className="font-medium text-slate-200">{q.question}</p>
                {q.options.map((option, index) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={answers[q.id] === index}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [q.id]: index }));
                      setResult(null);
                    }}
                    className={`w-full text-left p-2 rounded-lg border text-sm transition-all ${
                      answers[q.id] === index
                        ? 'border-blue-500 bg-blue-500/10 text-white'
                        : 'border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </fieldset>
            ))}
          </div>
          <Button
            onClick={handleSubmit}
            disabled={!allAnswered || busy}
            className="bg-blue-600 hover:bg-blue-500 text-white"
          >
            {busy ? 'Checking...' : 'Submit answers'}
          </Button>
          {result && (
            <p role="status" className={`mt-3 text-sm ${result.passed ? 'text-green-400' : 'text-amber-400'}`}>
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
