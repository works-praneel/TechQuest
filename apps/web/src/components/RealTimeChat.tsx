import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { Input } from '@techquest/ui';
import { Button } from '@techquest/ui';
import { Send, UserCheck, Clock, Zap } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

interface Message {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  timestamp: string;
  avatar?: string;
}

interface OnlineUser {
  id: string;
  name: string;
  avatar?: string;
  lastSeen: string;
  xpBoost?: number;
}

export const RealTimeChat: React.FC<{
  subjectId?: string;
  lessonId?: string;
}> = ({ subjectId: _subjectId, lessonId: _lessonId }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    const initialUsers: OnlineUser[] = [
      { id: 'user1', name: 'Alex', lastSeen: new Date().toISOString(), xpBoost: 50 },
      { id: 'user2', name: 'Sam', lastSeen: new Date().toISOString() },
      { id: 'user3', name: user?.username || 'You', lastSeen: new Date().toISOString() },
    ];
    setOnlineUsers(initialUsers);

    const timer = setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          authorId: 'user1',
          authorName: 'Alex',
          content: 'I just completed the Smart Contracts module!',
          timestamp: new Date().toISOString(),
        }
      ]);
    }, 2000);

    return () => clearTimeout(timer);
  }, [user?.username]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;

    const message: Message = {
      id: Date.now().toString(),
      authorId: user.id,
      authorName: user.username,
      content: newMessage,
      timestamp: new Date().toISOString(),
      avatar: user.avatar_url,
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
    setIsTyping(false);
  };

  const handleTyping = () => {
    if (!isTyping) setIsTyping(true);
    setTimeout(() => setIsTyping(false), 2000);
  };

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-400" />
            <span>Live Collaboration</span>
          </CardTitle>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{onlineUsers.length} Online</span>
            </div>
            <Zap className="w-3 h-3 text-purple-400" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {onlineUsers.map(u => (
            <div key={u.id} className="flex-shrink-0 text-center">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm mb-1">
                {u.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs text-slate-400 truncate max-w-16">{u.name}</span>
              {u.xpBoost && (
                <span className="text-xs text-amber-400">+{u.xpBoost}XP</span>
              )}
            </div>
          ))}
        </div>

        <div className="h-48 overflow-y-auto space-y-2">
          {messages.map(msg => (
            <div key={msg.id} className="flex gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs">
                {msg.authorName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="bg-slate-800/50 rounded-lg p-2">
                  <span className="text-xs text-slate-400">{msg.authorName}</span>
                  <p className="text-sm text-white">{msg.content}</p>
                </div>
                <span className="text-xs text-slate-600">
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs">
                <UserCheck className="w-3 h-3" />
              </div>
              <div className="bg-slate-800/50 rounded-lg p-2">
                <div className="flex space-x-1">
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce animation-delay-1"></span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full animate-bounce animation-delay-2"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => {
              setNewMessage(e.target.value);
              handleTyping();
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask for help, share insights..."
            className="flex-1 bg-slate-800 border-slate-700"
          />
          <Button
            onClick={handleSendMessage}
            className="bg-blue-600 hover:bg-blue-500"
            disabled={!newMessage.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

