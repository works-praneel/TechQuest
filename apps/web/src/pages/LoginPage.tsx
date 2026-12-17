import { AuthProvider } from '@techquest/shared';
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAuthStore } from '../store/authStore';
import { signIn, signInWithOAuth } from '../lib/supabase';
import { Github, Mail } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore(state => state.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { data, error: signInError } = await signIn(email, password);

    if (signInError) {
      setError(signInError.message);
      setIsLoading(false);
      return;
    }

    if (data.user && data.session) {
      const authUser = {
        id: data.user.id,
        email: data.user.email!,
        username: data.user.user_metadata.username || data.user.email!.split('@')[0],
        preferences: data.user.user_metadata.preferences || { theme: 'system', language: 'en', sound_enabled: true, music_enabled: true, auto_save_enabled: true, hint_tokens_notifications: true, streak_reminders: true, analytics_opt_in: false },
        auth_provider: AuthProvider.Email,
        mfa_enabled: false,
        created_at: data.user.created_at,
        last_login_at: new Date().toISOString(),
      };
      
      setAuth(authUser, data.session.access_token, data.session.refresh_token);
      navigate(from, { replace: true });
    }
    setIsLoading(false);
  };

  const handleOAuthSignIn = async (provider: 'github' | 'google' | 'discord') => {
    const { error: oauthError } = await signInWithOAuth(provider);
    if (oauthError) setError(oauthError.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <Card className="w-full max-w-md bg-slate-900 border-slate-800 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="p-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg">{error}</div>}
          
          <form onSubmit={handleLogin} className="space-y-4">
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="bg-slate-800 border-slate-700" />
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="bg-slate-800 border-slate-700" />
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-500" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-slate-900 px-2 text-slate-500">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={() => handleOAuthSignIn('github')} className="border-slate-800 bg-slate-800/50 hover:bg-slate-800">
              <Github className="w-4 h-4 mr-2" /> GitHub
            </Button>
            <Button variant="outline" onClick={() => { setEmail('demo@techquest.app'); setPassword('demo123'); }} className="border-slate-800 bg-slate-800/50 hover:bg-slate-800">
              <Mail className="w-4 h-4 mr-2" /> Demo User
            </Button>
          </div>

          <p className="text-center text-sm text-slate-400">
            No account? <Link to="/register" className="text-blue-400 hover:underline">Sign up</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;

