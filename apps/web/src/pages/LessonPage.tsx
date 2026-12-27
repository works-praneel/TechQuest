import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, Badge } from '@techquest/ui';
import subjectsData from '../data/subjects.json';
import lessonsData from '../data/lessons.json';
import { LifeHearts } from '@/components/LifeHearts';
import { LessonQuiz } from '@/components/LessonQuiz';
import { LessonContent } from '@/components/LessonContent';
import { ExerciseLab } from '@/components/ExerciseLab';
import { splitLesson } from '@/lib/exercise';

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
  const exercise = splitLesson(markdownContent);

  const backPath = subject?.id ? `/subject/${subject.id}` : '/subjects';

  return (
    <div className="max-w-4xl mx-auto py-4 text-slate-900 dark:text-white font-sans">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(backPath)}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-2 -ml-3"
          >
            ← Back to Subject
          </Button>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{node.title}</h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Subject: {subject?.name ?? 'Unknown'} | {node.title}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="outline" className="text-blue-700 border-blue-300 bg-blue-50 dark:text-blue-400 dark:border-blue-500/30 dark:bg-blue-500/10">
            +{node.xp_reward ?? 0} XP
          </Badge>
          <LifeHearts />
        </div>
      </div>

      {/* Interactive Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 mb-6 pb-2">
        <Button
          variant={activeTab === 'learn' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('learn')}
          className={activeTab === 'learn' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}
        >
          📖 Interactive Lesson
        </Button>
        <Button
          variant={activeTab === 'practice' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('practice')}
          className={activeTab === 'practice' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}
        >
          💻 Hands-on Code Lab
        </Button>
        <Button
          variant={activeTab === 'quiz' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('quiz')}
          className={activeTab === 'quiz' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}
        >
          🎯 Knowledge Check
        </Button>
        <Button
          variant={activeTab === 'simulator' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('simulator')}
          className={activeTab === 'simulator' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}
        >
          🎮 Simulator Lab
        </Button>
      </div>

      {/* Tab Content Rendering */}
      {activeTab === 'learn' && (
        <Card className="mb-8 shadow-sm dark:shadow-xl overflow-hidden">
          <CardContent className="p-5 sm:p-10">
            <LessonContent markdown={exercise.lesson} />
            {exercise.prompt && (
              <div className="mx-auto mt-10 max-w-3xl">
                <Button onClick={() => setActiveTab('practice')} className="bg-blue-600 hover:bg-blue-700 text-white">
                  Try the exercise →
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === 'practice' && exercise.prompt && (
        <ExerciseLab
          key={`${subject.id}/${node.id}`}
          storageKey={`${subject.id}/${node.id}`}
          exercise={exercise}
        />
      )}

      {((activeTab === 'practice' && !exercise.prompt) || activeTab === 'simulator') && (
        <Card className="mb-8 p-6 shadow-sm dark:shadow-xl">
          <p className="text-slate-600 dark:text-slate-400 text-sm">Coming soon.</p>
        </Card>
      )}

      {activeTab === 'quiz' && (
        <LessonQuiz key={`${subject.id}/${node.id}`} slug={subject.id} nodeId={node.id} />
      )}

      <div className="flex flex-wrap justify-between items-center gap-4 bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
        <Button
          variant="outline"
          onClick={() => navigate(backPath)}
          className="border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
        >
          Back to Curriculum
        </Button>
        <p className="text-sm text-slate-600 dark:text-slate-400">Pass the Knowledge Check to earn XP.</p>
      </div>
    </div>
  );
};

export default LessonPage;
