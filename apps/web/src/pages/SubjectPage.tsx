import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import subjectsData from '../data/subjects.json';

export const SubjectPage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const subject = (subjectsData as any[]).find((s: any) => s.id === subjectId) || subjectsData[0];

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-16">
      <div className="bg-gradient-to-r from-blue-900/40 via-purple-900/40 to-slate-900 border-b border-slate-800 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-4xl">{subject.icon}</span>
              <h1 className="text-3xl font-bold">{subject.name}</h1>
            </div>
            <p className="text-slate-300 max-w-2xl">{subject.description}</p>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <Badge variant="secondary">{subject.difficulty}</Badge>
              <Badge variant="outline">{subject.estimated_hours} Hours</Badge>
              <Badge variant="default" className="bg-green-600">{subject.nodes.length} Modules</Badge>
            </div>
          </div>
          <Link to={`/subject/${subject.id}/skill-tree`}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white gap-2">
              🌿 View Skill Tree
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <h2 className="text-2xl font-bold mb-6">Curriculum Modules</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subject.nodes.map((node: any) => (
            <Card key={node.id} className="bg-slate-900 border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs uppercase font-mono tracking-wider text-blue-400">{node.type}</span>
                  <span className="text-xs text-slate-400">+{node.xp_reward} XP</span>
                </div>
                <h3 className="font-semibold text-lg mb-1 text-white">{node.title}</h3>
                <p className="text-sm text-slate-400 line-clamp-2 mb-4">{node.description}</p>
                <Link to={`/subject/${subject.id}/lesson/${node.id}`}>
                  <Button size="sm" className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200">
                    Start Module →
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SubjectPage;
