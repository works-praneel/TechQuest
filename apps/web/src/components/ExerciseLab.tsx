import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button, Card } from '@techquest/ui';
import { LessonContent } from './LessonContent';
import type { Exercise } from '../lib/exercise';

const UNLOCK_MS = 5 * 60 * 1000;
const RUN_LIMIT_MS = 8000;

interface Reply {
  id: number;
  ok: boolean;
  output?: string;
  starter?: string;
  tests?: string;
}

// Storage can be unavailable (private mode), so failures are ignored
const load = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* nothing to do */
  }
};

function usePython() {
  const worker = useRef<Worker | null>(null);
  const nextId = useRef(0);

  const stop = useCallback(() => {
    worker.current?.terminate();
    worker.current = null;
  }, []);
  useEffect(() => stop, [stop]);

  return useCallback(
    (message: Record<string, string>) =>
      new Promise<Reply>((resolve) => {
        const first = !worker.current;
        worker.current ??= new Worker('/py-worker.js');
        const current = worker.current;
        const id = (nextId.current += 1);
        const finish = (reply: Reply) => {
          clearTimeout(timer);
          current.removeEventListener('message', onMessage);
          resolve(reply);
        };
        const onMessage = ({ data }: MessageEvent<Reply>) => data.id === id && finish(data);
        // The first run also downloads Python, so it gets longer
        const timer = setTimeout(() => {
          stop();
          finish({ id, ok: false, output: 'Stopped: the code took too long. Check for an infinite loop.' });
        }, first ? 60000 : RUN_LIMIT_MS);
        current.addEventListener('message', onMessage);
        current.onerror = () => {
          stop();
          finish({ id, ok: false, output: 'Python could not be loaded. Check your internet connection.' });
        };
        current.postMessage({ ...message, id });
      }),
    [stop]
  );
}

export function ExerciseLab({ storageKey, exercise }: { storageKey: string; exercise: Exercise }) {
  const codeKey = `tq-code:${storageKey}`;
  const timeKey = `tq-started:${storageKey}`;
  const isCoding = !!exercise.solutionCode;

  const run = usePython();
  const [code, setCode] = useState(() => load(codeKey) ?? '');
  const [starter, setStarter] = useState('');
  const [tests, setTests] = useState('');
  const [output, setOutput] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'busy' | 'passed' | 'failed'>(
    isCoding ? 'loading' : 'idle'
  );
  const [startedAt] = useState(() => {
    const saved = Number(load(timeKey));
    if (saved) return saved;
    save(timeKey, String(Date.now()));
    return Date.now();
  });
  const [now, setNow] = useState(() => Date.now());
  const [revealed, setRevealed] = useState(false);

  const remaining = Math.max(0, startedAt + UNLOCK_MS - now);
  const unlocked = remaining === 0 || status === 'passed';

  useEffect(() => {
    if (unlocked) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [unlocked]);

  useEffect(() => {
    if (!isCoding) return;
    run({ type: 'split', solution: exercise.solutionCode }).then((reply) => {
      if (!reply.ok) {
        setOutput(reply.output ?? '');
        setStatus('failed');
        return;
      }
      setStarter(reply.starter ?? '');
      setTests(reply.tests ?? '');
      setCode((current) => current || (reply.starter ?? ''));
      setStatus('idle');
    });
  }, [isCoding, exercise.solutionCode, run]);

  const execute = async (withTests: boolean) => {
    setStatus('busy');
    setOutput('');
    const reply = await run({ type: 'run', code: withTests ? `${code}\n\n${tests}` : code });
    setOutput(reply.output || (reply.ok ? '(no output)' : 'Failed'));
    setStatus(withTests ? (reply.ok ? 'passed' : 'failed') : 'idle');
  };

  const edit = (value: string) => {
    setCode(value);
    save(codeKey, value);
  };

  // Tab indents instead of leaving the editor; Escape leaves it
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Escape') event.currentTarget.blur();
    if (event.key !== 'Tab' || event.shiftKey) return;
    event.preventDefault();
    const { selectionStart, selectionEnd } = event.currentTarget;
    const target = event.currentTarget;
    edit(`${code.slice(0, selectionStart)}    ${code.slice(selectionEnd)}`);
    requestAnimationFrame(() => target.setSelectionRange(selectionStart + 4, selectionStart + 4));
  };

  const busy = status === 'busy' || status === 'loading';
  const clock = `${Math.floor(remaining / 60000)}:${String(Math.floor(remaining / 1000) % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-6 mb-8">
      <Card className="p-5 sm:p-8 shadow-xl">
        <h2 className="text-xl font-bold mb-4">Exercise</h2>
        <LessonContent markdown={exercise.prompt} />
      </Card>

      {isCoding && (
        <Card className="overflow-hidden shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <span className="text-sm font-semibold">Python</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => edit(starter)}>
                Reset
              </Button>
              <Button variant="outline" size="sm" disabled={busy} onClick={() => execute(false)}>
                ▶ Run
              </Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-500 text-white" disabled={busy || !tests} onClick={() => execute(true)}>
                Check answer
              </Button>
            </div>
          </div>
          <textarea
            aria-label="Python code editor"
            value={code}
            onChange={(event) => edit(event.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={Math.min(24, Math.max(12, code.split('\n').length + 2))}
            className="block w-full resize-y bg-[#0d1117] p-4 font-mono text-sm leading-6 text-slate-100 outline-none"
          />
          <div className="border-t px-4 py-3" role="status">
            {status === 'loading' && <p className="text-sm text-slate-500">Loading Python (first time only)...</p>}
            {status === 'busy' && <p className="text-sm text-slate-500">Running...</p>}
            {status === 'passed' && <p className="mb-2 text-sm font-semibold text-green-500">All tests passed.</p>}
            {status === 'failed' && <p className="mb-2 text-sm font-semibold text-red-500">Not passing yet.</p>}
            {output && <pre className="max-h-64 overflow-auto whitespace-pre-wrap font-mono text-sm">{output}</pre>}
          </div>
          {tests && (
            <details className="border-t px-4 py-3 text-sm">
              <summary className="cursor-pointer text-slate-500">Show the tests your code must pass</summary>
              <pre className="mt-2 overflow-x-auto font-mono">{tests}</pre>
            </details>
          )}
        </Card>
      )}

      {exercise.solution && (
        <Card className="p-5 sm:p-8">
          {!unlocked && (
            <p className="text-sm text-slate-500">
              🔒 The solution unlocks in <span className="font-mono font-semibold">{clock}</span>
              {isCoding ? ', or as soon as your code passes.' : '. Try it yourself first.'}
            </p>
          )}
          {unlocked && (
            <>
              <Button variant="outline" onClick={() => setRevealed((value) => !value)}>
                {revealed ? 'Hide solution' : 'Show solution'}
              </Button>
              {revealed && (
                <div className="mt-6">
                  <LessonContent markdown={exercise.solution} />
                </div>
              )}
            </>
          )}
        </Card>
      )}
    </div>
  );
}
