import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import subjectsData from '../data/subjects.json';

export const SkillTreePage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const subject = (subjectsData as any[]).find((s: any) => s.id === subjectId) || subjectsData[0];

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => navigate(`/subject/${subjectId}`)} className="text-slate-400 mb-2">← Back to Subject</Button>
            <h1 className="text-3xl font-bold">Skill Tree: {subject.name}</h1>
            <p className="text-slate-400 mt-2">Unlock nodes sequentially to achieve full mastery</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subject.nodes.map((node: any, idx: number) => (
            <Card key={node.id} className="bg-slate-900 border-slate-800 p-6 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${idx === 0 ? 'bg-blue-600' : 'bg-slate-800'}`}>
                  {idx + 1}
                </div>
                <div>
                  <h3 className="font-bold text-white">{node.title}</h3>
                  <Badge variant="outline" className="border-slate-700 text-slate-400">{node.type}</Badge>
                </div>
              </div>
              <p className="text-slate-400 text-sm flex-grow">{node.description}</p>
              <Button size="sm" onClick={() => navigate(`/subject/${subject.id}/lesson/${node.id}`)} className="bg-slate-800 hover:bg-slate-700">
                View Module
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SkillTreePage;

