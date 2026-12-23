import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Badge, Card, CardContent } from '@techquest/ui';
import { Shield, Globe, Server, GitBranch, Terminal, Code, Brain, Bot, Zap, TestTube, Bug, ClipboardList, ChevronRight, Moon, Sun, LayoutDashboard, ArrowLeft } from 'lucide-react';
import subjectsData from '../data/subjects.json';
import { useAuthStore } from '../store/authStore';

const subjectIcons: Record<string, React.ElementType> = {
  blockchain: Shield,
  iot: Globe,
  cybersecurity: Shield,
  devops: Server,
  agile: GitBranch,
  dsa: Terminal,
  oops: Code,
  'computer-networks': Globe,
  'system-design': Brain,
  'programming-languages': Terminal,
  'gen-ai': Bot,
  'agentic-ai': Zap,
  'software-testing': TestTube,
  'software-debugging': Bug,
  'test-case-design': ClipboardList,
};

const subjectColors: Record<string, string> = {
  blockchain: 'from-orange-500 to-amber-600',
  iot: 'from-blue-500 to-cyan-600',
  cybersecurity: 'from-red-500 to-rose-600',
  devops: 'from-purple-500 to-indigo-600',
  agile: 'from-green-500 to-emerald-600',
  dsa: 'from-indigo-500 to-blue-600',
  oops: 'from-pink-500 to-red-500',
  'computer-networks': 'from-teal-500 to-cyan-600',
  'system-design': 'from-violet-500 to-purple-600',
  'programming-languages': 'from-cyan-500 to-blue-600',
  'gen-ai': 'from-fuchsia-500 to-pink-600',
  'agentic-ai': 'from-amber-500 to-orange-600',
  'software-testing': 'from-emerald-500 to-green-600',
  'software-debugging': 'from-sky-500 to-blue-600',
  'test-case-design': 'from-rose-500 to-pink-600',
};

export const SubjectsListPage: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated, theme, toggleTheme } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      {/* Top Navbar for Public/Authenticated access */}
      <header className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Home</span>
          </Link>
          <div className="h-4 w-px bg-slate-800" />
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <span className="text-xl font-bold text-white">TechQuest</span>
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          {isAuthenticated ? (
            <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors">
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-slate-300 hover:text-white font-medium text-sm transition-colors">Log in</Link>
              <Link to="/register" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-sm transition-colors">Get Started</Link>
            </div>
          )}
        </div>
      </header>

      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900/50 via-slate-800/30 to-slate-900/50 border-b border-slate-800 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Learning Subjects</h1>
          <p className="text-slate-400 max-w-2xl">Master tech skills through immersive games, simulations, and hands-on challenges</p>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(subjectsData as any[]).map((subject: any) => {
            const Icon = subjectIcons[subject.id] || Shield;
            const colorClass = subjectColors[subject.id] || 'from-blue-500 to-purple-600';
            const isActive = location.pathname.includes(`/subject/${subject.id}`);
            
            return (
              <div
                key={subject.id}
              >
                <Link
                  to={`/subject/${subject.id}`}
                  className={`group block rounded-xl border transition-all duration-200 ${
                    isActive
                      ? 'border-blue-500/50 bg-blue-500/10'
                      : 'border-slate-800 bg-slate-900 hover:border-slate-700 hover:bg-slate-800/30'
                  }`}
                >
                  <Card className="bg-transparent border-0 shadow-none">
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass} text-white text-2xl mb-2`}>
                          {subject.icon || <Icon className="w-6 h-6" />}
                        </div>
                        <Badge variant={isActive ? 'default' : 'outline'} className={isActive ? 'bg-blue-600 text-white' : 'border-slate-700 text-slate-400'}>
                          {subject.difficulty}
                        </Badge>
                      </div>
                      <div className="flex-1 flex flex-col">
                        <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">
                          {subject.name}
                        </h3>
                        <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">{subject.description}</p>
                        <div className="flex items-center justify-between text-sm text-slate-500">
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              {subject.nodes?.length || 0} modules
                            </span>
                            <span>
                              {subject.estimated_hours || 0}h
                            </span>
                          </div>
                          <ChevronRight className={`w-5 h-5 transition-transform ${isActive ? 'translate-x-1' : 'group-hover:translate-x-1'}`} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SubjectsListPage;
