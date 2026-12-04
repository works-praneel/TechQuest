import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const ProfilePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">Profile</h1>

        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-3xl text-white font-bold">
                JD
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">John Developer</h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">john@example.com</p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
                  <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Level 12</Badge>
                  <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">12,500 XP</Badge>
                  <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">7 day streak 🔥</Badge>
                </div>
              </div>
              <Button variant="outline">Edit Profile</Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { subject: 'Blockchain', progress: 35, color: 'from-orange-500 to-amber-600' },
                  { subject: 'IoT', progress: 60, color: 'from-blue-500 to-cyan-600' },
                  { subject: 'Cyber Security', progress: 20, color: 'from-red-500 to-rose-600' },
                  { subject: 'DevOps', progress: 45, color: 'from-green-500 to-emerald-600' },
                  { subject: 'AI & ML', progress: 10, color: 'from-purple-500 to-violet-600' },
                ].map((item) => (
                  <div key={item.subject} className="flex items-center gap-4">
                    <span className="w-40 font-medium text-slate-700 dark:text-slate-300">{item.subject}</span>
                    <div className="flex-1 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${item.color} rounded-full transition-all duration-500`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-sm text-slate-500 dark:text-slate-400">{item.progress}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { name: 'First Steps', desc: 'Complete your first lesson', icon: '👶', earned: true },
                  { name: 'Code Warrior', desc: 'Complete 10 coding challenges', icon: '⚔️', earned: true },
                  { name: 'Project Builder', desc: 'Submit 3 projects', icon: '🏗️', earned: true },
                  { name: 'Boss Slayer', desc: 'Defeat your first boss', icon: '👑', earned: false },
                  { name: 'Streak Master', desc: 'Maintain 30 day streak', icon: '🔥', earned: false },
                ].map((achievement) => (
                  <div 
                    key={achievement.name} 
                    className={`flex items-center gap-3 p-3 rounded-lg ${achievement.earned ? 'bg-green-50 dark:bg-green-900/20' : 'bg-slate-100 dark:bg-slate-800 opacity-50'}`}
                  >
                    <span className="text-2xl">{achievement.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white">{achievement.name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{achievement.desc}</p>
                    </div>
                    {achievement.earned && (
                      <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
