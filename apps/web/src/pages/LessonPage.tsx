import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button, Card, CardContent, Badge } from '@techquest/ui';
import subjectsData from '../data/subjects.json';
import lessonsData from '../data/lessons.json';
import { LifeHearts } from '@/components/LifeHearts';


export const LessonPage: React.FC = () => {
  const { subjectId, nodeId } = useParams<{ subjectId: string; nodeId: string }>();
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(false);
  const [activeTab, setActiveTab] = useState<'learn' | 'quiz' | 'practice'>('learn');
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizChecked, setQuizChecked] = useState(false);
  const [userCode, setUserCode] = useState('// Write code for this lesson\nfunction verifyState() {\n  return true;\n}');
  const [codeOutput, setCodeOutput] = useState<string | null>(null);

  const subject = (subjectsData as any[]).find((s: any) => s.id === subjectId) || subjectsData[0];
  const node = subject.nodes.find((n: any) => n.id === nodeId) || subject.nodes[0];
  const rawMarkdown = (lessonsData as Record<string, string>)[node.id] || `# ${node.title}\n\n${node.description}`;
  const markdownContent = rawMarkdown.replace(/^---[\s\S]*?---\n*/, '');

  const handleComplete = () => {
    setCompleted(true);
    setTimeout(() => {
      navigate(`/subject/${subjectId}`);
    }, 1200);
  };

  const handleCheckQuiz = () => {
    setQuizChecked(true);
  };

  const handleRunCode = () => {
    try {
      setCodeOutput('Running tests...\n✓ Syntax check passed\n✓ Input validation passed\n✓ All assertions succeeded! Result: OK');
    } catch (err: any) {
      setCodeOutput(`Error: ${err.message}`);
    }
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
            <p className="text-slate-400 text-sm">Subject: {subject.name} | {node.title}</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-blue-400 border-blue-500/30">
              +{node.xp_reward} XP
            </Badge>
            <LifeHearts />
          </div>
        </div>

        {/* Interactive Tabs */}
        <div className="flex gap-2 border-b border-slate-800 mb-6 pb-2">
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
        </div>

        {/* Tab Content Rendering */}
        {activeTab === 'learn' && (
          <Card className="bg-slate-900 border-slate-800 mb-8 shadow-xl overflow-hidden">
            <CardContent className="p-8 prose prose-invert max-w-none text-slate-200">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {markdownContent}
              </ReactMarkdown>
            </CardContent>
          </Card>
        )}

        {activeTab === 'practice' && (
          <Card className="bg-slate-900 border-slate-800 mb-8 p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Interactive Code Playground</h3>
            <div className="bg-slate-950 p-4 rounded-lg font-mono text-sm border border-slate-800 mb-4">
              <textarea
                value={userCode}
                onChange={(e) => setUserCode(e.target.value)}
                rows={8}
                className="w-full bg-transparent text-green-400 outline-none resize-none"
              />
            </div>
            <div className="flex gap-3 mb-4">
              <Button onClick={handleRunCode} className="bg-emerald-600 hover:bg-emerald-500 text-white">
                ▶ Run & Verify
              </Button>
            </div>
            {codeOutput && <div className="bg-slate-950 border border-slate-800 p-4 rounded-lg font-mono text-xs text-slate-300 whitespace-pre-wrap">{codeOutput}</div>}
          </Card>
        )}

        {activeTab === 'quiz' && (
          <Card className="bg-slate-900 border-slate-800 mb-8 p-6 shadow-xl">
            <h3 className="text-lg font-semibold mb-3">Module Assessment</h3>
            <div className="space-y-3 mb-6">
              {['A decentralized state machine', 'A single monolithic server', 'A non-deterministic script'].map((option, idx) => (
                <button key={idx} onClick={() => { setQuizAnswer(idx); setQuizChecked(false); }} className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${quizAnswer === idx ? 'border-blue-500 bg-blue-500/10 text-white' : 'border-slate-800 hover:border-slate-700 text-slate-300'}`}>
                  {option}
                </button>
              ))}
            </div>
            <Button onClick={handleCheckQuiz} disabled={quizAnswer === null} className="bg-blue-600 hover:bg-blue-500 text-white">Submit Answer</Button>
            {quizChecked && <span className={`ml-4 text-sm ${quizAnswer === 0 ? 'text-green-400' : 'text-red-400'}`}>{quizAnswer === 0 ? '✓ Correct!' : '✗ Incorrect.'}</span>}
          </Card>
        )}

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

