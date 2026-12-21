import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { Button } from '@techquest/ui';
import { Input } from '@techquest/ui';
import { Bot, Send, BookOpen, Bug, Code, Lightbulb } from 'lucide-react';

interface AITutorProps {
  _context?: string;
  _lessonId?: string;
  subjectId?: string;
}

const tutorModes = [
  { id: 'explain', name: 'Explain', icon: BookOpen, description: 'Get clear explanations' },
  { id: 'debug', name: 'Debug', icon: Bug, description: 'Find and fix errors' },
  { id: 'code', name: 'Code', icon: Code, description: 'Write code examples' },
  { id: 'hint', name: 'Hint', icon: Lightbulb, description: 'Get hints and tips' },
];

export const AITutor: React.FC<AITutorProps> = ({ subjectId }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [activeMode, setActiveMode] = useState('explain');
  const [isLoading, setIsLoading] = useState(false);
  // const { user } = useAuthStore();

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const aiResponse = {
      role: 'assistant' as const,
      content: `As your AI tutor, here's what I can help with in [${activeMode}]:
      
${input}
      
Would you like me to:
- Provide a deeper explanation
- Show code examples
- Suggest next steps
- Connect with other learners
      
This AI-powered assistance is available to all TechQuest users.`,
    };
    
    setMessages(prev => [...prev, aiResponse]);
    setIsLoading(false);
  };

  return (
    <Card className="bg-slate-900 border-slate-800">
      <CardHeader>
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          <Bot className="w-5 h-5 text-purple-400" />
          <span>AI Tutor</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="grid grid-cols-4 gap-2">
          {tutorModes.map(mode => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id)}
                className={`p-2 rounded-lg transition-all ${
                  activeMode === mode.id
                    ? 'bg-purple-600/20 text-purple-300'
                    : 'bg-slate-800/30 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 mx-auto" />
                <div className="text-xs mt-1">{mode.name}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" className="border-slate-700 text-slate-300">
            Explain this concept
          </Button>
          <Button variant="outline" size="sm" className="border-slate-700 text-slate-300">
            Show me code
          </Button>
        </div>

        <div className="h-48 overflow-y-auto space-y-2 p-3 bg-slate-950 rounded-lg">
          <div className="text-center text-slate-500 text-sm py-4">
            🎮 AI Tutor is ready to help!
            <div className="text-xs mt-2">Context: {subjectId || 'General'}</div>
          </div>
          
          {messages.map((msg, idx) => (
            <div key={idx} className="flex gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                msg.role === 'user' ? 'bg-blue-600' : 'bg-purple-600'
              }`}>
                {msg.role === 'user' ? '🧑' : '🤖'}
              </div>
              <div className="flex-1">
                <div className={`rounded-lg p-2 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-blue-600/20 text-blue-200' 
                    : 'bg-slate-800 text-slate-200'
                }`}>
                  {msg.content.split('\n').map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex gap-2">
              <div className="w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center">
                🤖
              </div>
              <div className="bg-slate-800 p-2 rounded-lg">
                <div className="flex space-x-1">
                  <span className="w-1 h-1 bg-purple-400 rounded-full animate-bounce"></span>
                  <span className="w-1 h-1 bg-purple-400 rounded-full animate-bounce animation-delay-1"></span>
                  <span className="w-1 h-1 bg-purple-400 rounded-full animate-bounce animation-delay-2"></span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Ask the AI Tutor about ${activeMode}...`}
            className="flex-1 bg-slate-800 border-slate-700"
          />
          <Button 
            onClick={handleSend} 
            className="bg-purple-600 hover:bg-purple-500"
            disabled={isLoading}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

