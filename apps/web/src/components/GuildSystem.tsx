import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { Button } from '@techquest/ui';
import { Badge } from '@techquest/ui';
import { Shield, Users, Zap, Calendar } from 'lucide-react';

interface Guild {
  id: string;
  name: string;
  icon: string;
  level: number;
  members: number;
  maxMembers: number;
  joinDate: string;
  xp: number;
  achievements: string[];
  region: string;
}

const myGuild: Guild = {
  id: 'tech-quest-guild',
  name: 'TechQuest Warriors',
  icon: '⚔️',
  level: 5,
  members: 8,
  maxMembers: 25,
  joinDate: '2024-01-15',
  xp: 45200,
  achievements: ['First Guild', 'Level 5', 'Community Helper'],
  region: 'Global'
};

export const GuildSystem: React.FC = () => {
  const [guild, setGuild] = useState<Guild>(myGuild);
  // const [showJoinModal, setShowJoinModal] = useState(false);
  // const [leaderboard, setLeaderboard] = useState<any[]>([]);
  // const { user } = useAuthStore();

  const handleDonateXp = () => {
    setGuild(prev => ({
      ...prev,
      xp: prev.xp + 500,
      achievements: [...prev.achievements, 'Generous Helper']
    }));
  };

  const handleClaimGuildReward = () => {
    if (guild.xp >= 10000) {
      setGuild(prev => ({
        ...prev,
        xp: prev.xp - 10000,
        achievements: [...prev.achievements, 'Guild Milestone']
      }));
    }
  };

  return (
    <div className="space-y-6">
      {/* My Guild Card */}
      <Card className="bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-purple-500/30">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-400" />
            <span>My Guild</span>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="text-4xl">{guild.icon}</div>
            <div className="flex-1">
              <h3 className="text-xl font-bold">{guild.name}</h3>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="default" className="bg-amber-600 text-white">Lv. {guild.level}</Badge>
                <Badge variant="outline" className="border-slate-600 text-slate-300">
                  {guild.members}/{guild.maxMembers} Members
                </Badge>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-white">{guild.xp.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">Total XP</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-green-400">{guild.achievements.length}</p>
                  <p className="text-xs text-slate-400">Achievements</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-400">{guild.region}</p>
                  <p className="text-xs text-slate-400">Region</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800">
              <Users className="w-4 h-4 mr-2" />
              Members
            </Button>
            <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800">
              <Calendar className="w-4 h-4 mr-2" />
              Events
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button onClick={handleDonateXp} className="bg-purple-600 hover:bg-purple-500">
              <Zap className="w-4 h-4 mr-2" />
              Donate XP
            </Button>
            <Button 
              onClick={handleClaimGuildReward}
              disabled={guild.xp < 10000}
              className={`bg-amber-600 hover:bg-amber-500 ${guild.xp < 10000 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Claim Reward
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Guild Achievements */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-bold">Guild Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {guild.achievements.map(achievement => (
              <Badge key={achievement} variant="default" className="bg-gradient-to-r from-amber-500 to-orange-500">
                {achievement}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

