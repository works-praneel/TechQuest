import { Link, useParams } from 'react-router-dom';

export function ComingSoon({ title }: { title: string }) {
  const { subjectId } = useParams<{ subjectId: string }>();
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center text-slate-900 dark:text-white">
      <h1 className="text-2xl font-bold mb-2">{title}</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-6">Coming soon.</p>
      <Link
        to={subjectId ? `/subject/${subjectId}` : '/subjects'}
        className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
      >
        ← Back
      </Link>
    </div>
  );
}
