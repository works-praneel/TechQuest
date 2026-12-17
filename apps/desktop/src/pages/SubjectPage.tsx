import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface SubjectModule {
  id: string;
  name: string;
  nodes: number;
  completed: number;
  type: 'lesson' | 'challenge' | 'project' | 'quiz' | 'boss';
}

interface SubjectData {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  totalNodes: number;
  completedNodes: number;
  xpReward: number;
  modules: SubjectModule[];
}

const subjectData: Record<string, SubjectData> = {
  blockchain: {
    id: 'blockchain',
    name: 'Blockchain',
    icon: '⛓️',
    description: 'Master decentralized systems, smart contracts, and Web3 development.',
    color: 'from-orange-500 to-amber-600',
    totalNodes: 45,
    completedNodes: 15,
    xpReward: 12500,
    modules: [
      { id: 'basics', name: 'Blockchain Basics', nodes: 8, completed: 8, type: 'lesson' },
      { id: 'crypto', name: 'Cryptography Fundamentals', nodes: 6, completed: 4, type: 'challenge' },
      { id: 'ethereum', name: 'Ethereum & Smart Contracts', nodes: 10, completed: 3, type: 'project' },
      { id: 'defi', name: 'DeFi Protocols', nodes: 8, completed: 0, type: 'quiz' },
      { id: 'advanced', name: 'Advanced Topics', nodes: 13, completed: 0, type: 'boss' },
    ]
  },
  iot: {
    id: 'iot',
    name: 'Internet of Things',
    icon: '📡',
    description: 'Build connected devices and IoT ecosystems from sensors to cloud.',
    color: 'from-blue-500 to-cyan-600',
    totalNodes: 38,
    completedNodes: 22,
    xpReward: 10800,
    modules: [
      { id: 'sensors', name: 'Sensors & Actuators', nodes: 8, completed: 8, type: 'lesson' },
      { id: 'protocols', name: 'Communication Protocols', nodes: 8, completed: 6, type: 'challenge' },
      { id: 'edge', name: 'Edge Computing', nodes: 6, completed: 4, type: 'project' },
      { id: 'cloud', name: 'Cloud Integration', nodes: 8, completed: 4, type: 'quiz' },
      { id: 'security', name: 'IoT Security', nodes: 8, completed: 0, type: 'boss' },
    ]
  },
  cybersecurity: {
    id: 'cybersecurity',
    name: 'Cyber Security',
    icon: '🔒',
    description: 'Defend systems, networks, and data against modern threats.',
    color: 'from-red-500 to-rose-600',
    totalNodes: 52,
    completedNodes: 10,
    xpReward: 15200,
    modules: [
      { id: 'network', name: 'Network Security', nodes: 10, completed: 5, type: 'lesson' },
      { id: 'web', name: 'Web Application Security', nodes: 12, completed: 3, type: 'challenge' },
      { id: 'crypto', name: 'Applied Cryptography', nodes: 8, completed: 2, type: 'project' },
      { id: 'forensics', name: 'Digital Forensics', nodes: 10, completed: 0, type: 'quiz' },
      { id: 'redteam', name: 'Red Team Operations', nodes: 12, completed: 0, type: 'boss' },
    ]
  },
  devops: {
    id: 'devops',
    name: 'DevOps',
    icon: '☁️',
    description: 'Master CI/CD, container orchestration, and cloud infrastructure.',
    color: 'from-purple-500 to-indigo-600',
    totalNodes: 44,
    completedNodes: 10,
    xpReward: 12500,
    modules: [
      { id: 'foundations', name: 'DevOps Foundations', nodes: 6, completed: 6, type: 'lesson' },
      { id: 'ci', name: 'CI/CD', nodes: 8, completed: 2, type: 'lesson' },
      { id: 'docker', name: 'Containerization', nodes: 6, completed: 1, type: 'challenge' },
      { id: 'k8s', name: 'Kubernetes', nodes: 8, completed: 1, type: 'project' },
      { id: 'iac', name: 'Infrastructure as Code', nodes: 6, completed: 0, type: 'quiz' },
      { id: 'security', name: 'Security', nodes: 10, completed: 0, type: 'boss' },
    ]
  },
  agile: {
    id: 'agile',
    name: 'Agile',
    icon: '🎯',
    description: 'Master Scrum, Kanban, product discovery, and agile leadership.',
    color: 'from-green-500 to-emerald-600',
    totalNodes: 35,
    completedNodes: 8,
    xpReward: 10000,
    modules: [
      { id: 'foundations', name: 'Agile Foundations', nodes: 6, completed: 6, type: 'lesson' },
      { id: 'scrum', name: 'Scrum', nodes: 8, completed: 2, type: 'challenge' },
      { id: 'kanban', name: 'Kanban', nodes: 6, completed: 0, type: 'lesson' },
      { id: 'product', name: 'Product Management', nodes: 10, completed: 0, type: 'project' },
      { id: 'advanced', name: 'Advanced Practices', nodes: 5, completed: 0, type: 'boss' },
    ]
  },
  dsa: {
    id: 'dsa',
    name: 'DSA',
    icon: '🧮',
    description: 'Master fundamental data structures, algorithms, and problem-solving techniques.',
    color: 'from-indigo-500 to-blue-600',
    totalNodes: 55,
    completedNodes: 12,
    xpReward: 15000,
    modules: [
      { id: 'foundations', name: 'Foundations', nodes: 8, completed: 4, type: 'lesson' },
      { id: 'arrays', name: 'Arrays', nodes: 8, completed: 2, type: 'lesson' },
      { id: 'lists', name: 'Linked Lists', nodes: 6, completed: 1, type: 'challenge' },
      { id: 'trees', name: 'Trees', nodes: 8, completed: 1, type: 'lesson' },
      { id: 'graphs', name: 'Graphs', nodes: 8, completed: 0, type: 'project' },
      { id: 'dp', name: 'Dynamic Programming', nodes: 8, completed: 0, type: 'quiz' },
      { id: 'boss', name: 'Boss Battle', nodes: 2, completed: 0, type: 'boss' },
    ]
  },
};

export const SubjectPage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const subject = subjectData[subjectId || ''] || subjectData.blockchain;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className={`relative bg-gradient-to-br ${subject.color} text-white`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl">{subject.icon}</span>
                <div>
                  <h1 className="text-3xl sm:text-4xl font-bold">{subject.name}</h1>
                  <p className="text-white/80 mt-1">{subject.description}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <Badge className="bg-white/20 text-white border-white/30">
                  {subject.completedNodes} / {subject.totalNodes} nodes completed
                </Badge>
                <Badge className="bg-white/20 text-white border-white/30">
                  {Math.round((subject.completedNodes / subject.totalNodes) * 100)}% progress
                </Badge>
                <Badge className="bg-white/20 text-white border-white/30">
                  +{subject.xpReward.toLocaleString()} XP
                </Badge>
              </div>
            </div>
            <div className="flex gap-3">
              <Link to={`/subject/${subjectId}/skill-tree`}>
                <Button size="lg" className="bg-white/20 hover:bg-white/30 text-white border-white/30 gap-2" rightIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                }>
                  View Skill Tree
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 gap-2" rightIcon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }>
                Continue Quest
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubjectPage;