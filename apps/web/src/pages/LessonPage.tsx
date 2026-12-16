import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { LifeHearts } from '@/components/LifeHearts';
import subjectsData from '../data/subjects.json';
import lessonsData from '../data/lessons.json';

export const LessonPage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(false);

  const subject = (subjectsData as any[]).find((s: any) => s.id === subjectId) || subjectsData[0];
  const node = subject.nodes.find((n: any) => n.id === nodeId) || subject.nodes[0];
  const markdownContent = (lessonsData as Record<string, string>)[node.id] || `# ${node.title}\n\n${node.description}`;

  const handleComplete = () => {
    setCompleted(true);
    setTimeout(() => {
      navigate(`/subject/${subjectId}`);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white py-8 px-4 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Button variant="ghost" size="sm" onClick={() => navigate(`/subject/${subjectId}`)} className="text-slate-400 hover:text-white mb-2">
              ← Back to Subject
            </Button>
            <h1 className="text-2xl font-bold">{node.title}</h1>
            <p className="text-slate-400 text-sm">Subject: {subject.name} • Reward: {node.xp_reward} XP</p>
          </div>
          <LifeHearts />
        </div>

        <Card className="bg-slate-900 border-slate-800 mb-8 shadow-xl overflow-hidden">
          <CardContent className="p-8 prose prose-invert max-w-none text-slate-200">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {markdownContent}
            </ReactMarkdown>
          </CardContent>
        </Card>

        {completed ? (
          <div className="p-6 rounded-xl bg-green-500/10 border border-green-500/30 text-center text-green-400 font-bold text-lg animate-pulse">
            🎉 Module Completed! +{node.xp_reward} XP Claimed! Redirecting...
          </div>
        ) : (
          <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
            <Button variant="outline" onClick={() => navigate(`/subject/${subjectId}`)} className="border-slate-700 text-slate-300">Back to Curriculum</Button>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-8" onClick={handleComplete}>
              Complete Lesson & Claim XP ✓
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonPage;

