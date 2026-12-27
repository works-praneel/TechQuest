import { isValidElement, useEffect, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';

const textOf = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
};

function useIsDark() {
  const read = () => document.documentElement.classList.contains('dark');
  const [isDark, setIsDark] = useState(read);
  useEffect(() => {
    const observer = new MutationObserver(() => setIsDark(read()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return isDark;
}

let diagramCount = 0;

// Mermaid is large, so it is loaded only when a lesson contains a diagram.
function Diagram({ source }: { source: string }) {
  const isDark = useIsDark();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    import('mermaid')
      .then(async ({ default: mermaid }) => {
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: isDark ? 'dark' : 'neutral' });
        diagramCount += 1;
        const result = await mermaid.render(`lesson-diagram-${diagramCount}`, source);
        if (!cancelled) setSvg(result.svg);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [source, isDark]);

  if (failed) return <pre className="overflow-x-auto rounded-xl p-4 text-sm">{source}</pre>;
  return (
    <figure
      className="not-prose my-8 flex justify-center overflow-x-auto rounded-xl border bg-slate-50 p-4 dark:bg-slate-950/60 [&_svg]:h-auto [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: svg ?? '' }}
    />
  );
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const className = isValidElement<{ className?: string }>(children) ? (children.props.className ?? '') : '';
  const language = /language-(\w+)/.exec(className)?.[1] ?? '';
  const source = textOf(children).replace(/\n$/, '');

  if (language === 'mermaid') return <Diagram source={source} />;

  if (language === 'output') {
    return (
      <div className="not-prose -mt-3 mb-8 rounded-xl border border-dashed bg-slate-50 dark:bg-slate-950/60">
        <p className="px-4 pt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Output</p>
        <pre className="overflow-x-auto px-4 pb-3 pt-1 font-mono text-sm text-slate-700 dark:text-slate-300">{source}</pre>
      </div>
    );
  }

  const copy = () => {
    navigator.clipboard?.writeText(source).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117] shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
        <span className="font-semibold uppercase tracking-wide">{language || 'code'}</span>
        <button type="button" onClick={copy} className="rounded px-2 py-1 hover:bg-slate-800 hover:text-white">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto text-sm leading-6">{children}</pre>
    </div>
  );
}

export function LessonContent({ markdown }: { markdown: string }) {
  // The front matter is metadata, not lesson text.
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '');
  return (
    <div
      className="prose prose-slate max-w-3xl mx-auto dark:prose-invert prose-headings:scroll-mt-24 prose-h1:text-3xl prose-h2:mt-12 prose-h2:border-b prose-h2:pb-2 prose-code:rounded prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:before:content-none prose-code:after:content-none dark:prose-code:bg-slate-800"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { plainText: ['mermaid', 'output'] }]]}
        components={{
          pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}
