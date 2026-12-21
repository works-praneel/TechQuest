import React from 'react';
import { Link } from 'react-router-dom';
import { Badge, Card, CardContent } from '@techquest/ui';
import subjectsData from '../data/subjects.json';

export const SubjectsListPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900/50 via-slate-800/30 to-slate-900/50 border-b border-slate-800 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">Learning Subjects</h1>
          <p className="text-slate-400 max-w-2xl">
            Master tech skills through immersive games, simulations, and hands-on challenges
          </p>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(subjectsData as any[]).map((subject: any) => {
            const isActive = window.location.pathname === `/subjects`;

            return (
              <div key={subject.id}>
                <Link to={`/subject/${subject.id}`} className="block">
                  <Card className="bg-transparent border-0 shadow-none">
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="flex items-start justify-between mb-4">
                        <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${subject.color} text-white text-2xl mb-2`}>
                          {subject.icon}
                        </div>
                        <Badge variant={isActive ? 'default' : 'outline'} className={isActive ? 'bg-blue-600 text-white' : 'border-slate-700 text-slate-400'}>
                          {subject.difficulty}
                        </Badge>
                      </div>
                      <div className="flex-1 flex flex-col">
                        <h3 className="text-xl font-bold mb-2 group-hover:text-blue-400 transition-colors">
                          {subject.name}
                        </h3>
                        <p className="text-slate-400 text-sm mb-4 line-clamp-2 flex-1">
                          {subject.description}
                        </p>
                        <div className="flex items-center justify-between text-sm text-slate-500">
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              {subject.modules?.length || 0} modules
                            </span>
                            <span>
                              {subject.estimated_hours || 0}h
                            </span>
                          </div>
                          <svg
                            className={`w-5 h-5 transition-transform ${isActive ? 'translate-x-1' : 'group-hover:translate-x-1'} text-slate-400`}
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            />
                          </svg>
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