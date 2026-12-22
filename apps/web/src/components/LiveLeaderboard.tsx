import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { Button } from '@techquest/ui';
import { Badge } from '@techquest/ui';
import { Trophy, TrendingUp, Users, ArrowUpRight, BookOpen } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getLeaderboard } from '../lib/supabase-data2';

interface LeaderboardEntry {
  id: string;
  username: string;
  avatar?: string;
  xp: number;
  level: number;
  streak: number;
  subject?: string;
  isCurrentUser?: boolean;
  positionChange?: number;
}

const leaderboardModes = [
  { id: 'global', name: 'Global', icon: Trophy },
  { id: 'weekly', name: 'Weekly', icon: TrendingUp },
  { id: 'friends', name: 'Friends', icon: Users },
  { id: 'subject', name: 'Subject', icon: BookOpen },
];

export const LiveLeaderboard: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMode, setActiveMode] = useState('global');
  const { user } = useAuthStore();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const { data, error } = await getLeaderboard(null, 'xp', undefined, undefined, 10);
        if (error) throw error;

        const mappedEntries: LeaderboardEntry[] = (data || []).map((entry: any, _idx: number) => ({
          id: entry.user_id,
          username: entry.profiles?.username || entry.profiles?.display_name || 'Unknown',
          avatar: entry.profiles?.avatar_url,
          xp: entry.score,
          level: Math.floor(Math.sqrt(entry.score / 100)) + 1,
          streak: 0,
          isCurrentUser: entry.user_id === user?.id,
          positionChange: 0,
        }));

        setEntries(mappedEntries);
      } catch (err) {
        console.error('Failed to fetch leaderboard:', err);
        setEntries([
          { id: '1', username: 'CryptoMaster42', xp: 15420, level: 28, streak: 12, isCurrentUser: false },
          { id: '2', username: 'BlockchainWizard', xp: 14890, level: 27, streak: 8, isCurrentUser: false },
          { id: user?.id || 'current', username: user?.username || 'You', xp: 12500, level: 25, streak: 5, isCurrentUser: true },
          { id: '4', username: 'DevOpsGuru', xp: 11200, level: 24, streak: 3, isCurrentUser: false, positionChange: 1 },
          { id: '5', username: 'AIPhreak', xp: 9850, level: 22, streak: 7, isCurrentUser: false, positionChange: -1 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [user?.id, user?.username, activeMode]);

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <span>Live Leaderboard</span>
        </CardTitle>
      </CardHeader>
      
      {loading && (
        <CardContent className="py-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-slate-400 text-sm">Loading leaderboard...</p>
        </CardContent>
      )}
      
      {!loading && (
        <CardContent className="space-y-3">
        <div className="grid grid-cols-4 gap-1">
          {leaderboardModes.map(mode => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={`p-1 rounded text-xs font-medium transition-all ${
                  activeMode === mode.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800/30 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3 h-3 mx-auto mb-1" />
                {mode.name}
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          {entries.map((entry, idx) => (
            <div 
              key={entry.id} 
              className={`flex items-center gap-3 p-2 rounded-lg transition-all ${
                entry.isCurrentUser ? 'bg-blue-600/20 border border-blue-500/30' : 'bg-slate-800/30'
              }`}
            >
              <div className="w-8 text-center">
                {entry.positionChange !== undefined && (
                  <span className={`text-xs ${
                    entry.positionChange > 0 ? 'text-green-400' : 
                    entry.positionChange < 0 ? 'text-red-400' : 'text-slate-500'
                  }`}>
                    {entry.positionChange > 0 ? '▲' : entry.positionChange < 0 ? '▼' : '●'}
                  </span>
                )}
                <span className="text-sm font-bold text-slate-300">#{idx + 1}</span>
              </div>
              
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm">
                {entry.username.charAt(0).toUpperCase()}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-white">{entry.username}</span>
                  {entry.isCurrentUser && (
                    <Badge variant="default" className="bg-blue-600 text-white text-xs">You</Badge>
                  )}
                </div>
                <div className="text-xs text-slate-400">
                  Level {entry.level} • {entry.streak} day streak
                </div>
              </div>
              
              <div className="text-right">
                <div className="font-bold text-sm text-white">{entry.xp.toLocaleString()} XP</div>
              </div>
            </div>
          ))}
        </div>

        <Button variant="outline" className="w-full border-slate-600 text-slate-300">
          <ArrowUpRight className="w-4 h-4 mr-2" />
          View Full Leaderboard
        </Button>
      </CardContent>
      )}
    </Card>
  );
};

