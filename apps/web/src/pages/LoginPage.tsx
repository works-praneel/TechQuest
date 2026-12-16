import { AuthProvider } from '@techquest/shared';
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAuthStore } from '../store/authStore';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore(state => state.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      const mockUser = {
        id: 'usr_' + Math.random().toString(36).substring(2, 9),
        email,
        username: email.split('@')[0] || 'Player',
        preferences: { theme: 'system' as const, language: 'en', sound_enabled: true, music_enabled: true, auto_save_enabled: true, hint_tokens_notifications: true, streak_reminders: true, analytics_opt_in: false },
        auth_provider: AuthProvider.Email,
        mfa_enabled: false,
        created_at: new Date().toISOString(),
        last_login_at: new Date().toISOString(),
      };
      setAuth(mockUser, 'mock_token', 'mock_refresh');
      setIsLoading(false);
      navigate(from, { replace: true });
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <Card className="w-full max-w-md bg-slate-900 border-slate-800 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleLogin} className="space-y-4">
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="bg-slate-800 border-slate-700" />
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="bg-slate-800 border-slate-700" />
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-500" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
          <Button onClick={() => { setEmail('demo@techquest.app'); setPassword('pass'); }} variant="outline" className="w-full border-slate-700">Demo Account</Button>
          <p className="text-center text-sm text-slate-400">
            No account? <Link to="/register" className="text-blue-400 hover:underline">Sign up</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;

