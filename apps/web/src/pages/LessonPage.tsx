import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button, Card, CardContent, Badge } from '@techquest/ui';
import subjectsData from '../data/subjects.json';
import lessonsData from '../data/lessons.json';
import { LifeHearts } from '@/components/LifeHearts';
import { LessonQuiz } from '@/components/LessonQuiz';

type InteractiveTab = 'learn' | 'practice' | 'quiz' | 'simulator';

interface LessonNode {
  id: string;
  title: string;
  description?: string;
  xp_reward?: number;
}

interface SubjectItem {
  id: string;
  name: string;
  nodes?: LessonNode[];
}

export const LessonPage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<InteractiveTab>('learn');
  const subjects = subjectsData as SubjectItem[];
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  const nodes = subject?.nodes ?? [];
  const node: LessonNode = nodes.find((n) => n.id === nodeId) ??
    nodes[0] ?? {
      id: nodeId ?? 'default-node',
      title: 'Lesson',
      description: '',
      xp_reward: 50,
    };

  const rawMarkdown =
    (lessonsData as Record<string, string>)[node.id] ??
    `# ${node.title}\n\n${node.description ?? ''}`;
  const markdownContent = rawMarkdown.replace(/^---[\s\S]*?---\n*/, '');

  const backPath = subject?.id ? `/subject/${subject.id}` : '/subjects';

  return (
    <div className="min-h-screen bg-slate-950 text-white py-8 px-4 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(backPath)}
              className="text-slate-400 hover:text-white mb-2"
            >
              ← Back to Subject
            </Button>
            <h1 className="text-2xl font-bold">{node.title}</h1>
            <p className="text-slate-400 text-sm">
              Subject: {subject?.name ?? 'Unknown'} | {node.title}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-blue-400 border-blue-500/30">
              +{node.xp_reward ?? 0} XP
            </Badge>
            <LifeHearts />
          </div>
        </div>

        {/* Interactive Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 mb-6 pb-2">
          <Button
            variant={activeTab === 'learn' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('learn')}
            className={activeTab === 'learn' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}
          >
            📖 Interactive Lesson
          </Button>
          <Button
            variant={activeTab === 'practice' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('practice')}
            className={activeTab === 'practice' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}
          >
            💻 Hands-on Code Lab
          </Button>
          <Button
            variant={activeTab === 'quiz' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('quiz')}
            className={activeTab === 'quiz' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}
          >
            🎯 Knowledge Check
          </Button>
          <Button
            variant={activeTab === 'simulator' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('simulator')}
            className={activeTab === 'simulator' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}
          >
            🎮 Simulator Lab
          </Button>
        </div>

        {/* Tab Content Rendering */}
        {activeTab === 'learn' && (
          <Card className="bg-slate-900 border-slate-800 mb-8 shadow-xl overflow-hidden">
            <CardContent className="p-8 prose prose-invert max-w-none text-slate-200">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdownContent}</ReactMarkdown>
            </CardContent>
          </Card>
        )}

        {(activeTab === 'practice' || activeTab === 'simulator') && (
          <Card className="bg-slate-900 border-slate-800 mb-8 p-6 shadow-xl">
            <p className="text-slate-400 text-sm">Coming soon.</p>
          </Card>
        )}

        {activeTab === 'quiz' && (
          <LessonQuiz key={`${subject.id}/${node.id}`} slug={subject.id} nodeId={node.id} />
        )}

        <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
          <Button
            variant="outline"
            onClick={() => navigate(backPath)}
            className="border-slate-700 text-slate-300"
          >
            Back to Curriculum
          </Button>
          <p className="text-sm text-slate-400">Pass the Knowledge Check to earn XP.</p>
        </div>
      </div>
    </div>
  );
};

export default LessonPage;
