import { Link, useParams } from 'react-router-dom';

export function ComingSoon({ title }: { title: string }) {
  const { subjectId } = useParams<{ subjectId: string }>();
  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-16 text-center">
      <h1 className="text-2xl font-bold mb-2">{title}</h1>
      <p className="text-slate-400 mb-6">Coming soon.</p>
      <Link to={subjectId ? `/subject/${subjectId}` : '/subjects'} className="text-blue-400 hover:text-blue-300">
        ← Back
      </Link>
    </div>
  );
}
