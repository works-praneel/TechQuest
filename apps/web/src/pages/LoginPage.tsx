import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Button, Input } from '@techquest/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';
import { signIn, signInWithOAuth } from '../lib/supabase';
import { Github, Chrome } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import {
  isRateLimited,
  recordFailedAttempt,
  recordSuccessfulAuth,
  mapSupabaseUserToShared,
  type UserPreferences,
} from '@techquest/shared';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore(state => state.setAuth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const from = (location.state as any)?.from?.pathname || '/dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Rate limiting: check if email is blocked before attempting sign-in
    const rateLimit = isRateLimited(email);
    if (rateLimit.limited) {
      const minutes = Math.ceil(rateLimit.remainingLockoutMs / 60000);
      setError(`Too many failed attempts. Try again in ${minutes} minute(s).`);
      setIsLoading(false);
      return;
    }

    const { data, error: signInError } = await signIn(email, password);

    if (signInError) {
      // Record failed attempt for rate limiting
      const result = recordFailedAttempt(email);
      if (!result.allowed) {
        const minutes = Math.ceil(result.remainingLockoutMs / 60000);
        setError(`Too many failed attempts. Try again in ${minutes} minute(s).`);
      } else {
        setError(signInError.message);
      }
      setIsLoading(false);
      return;
    }

    if (data.user && data.session) {
      // Successful auth — clear rate limit counter
      recordSuccessfulAuth(email);

      const storedPreferences = data.user.user_metadata?.preferences;
      const preferences =
        storedPreferences && typeof storedPreferences === 'object'
          ? (storedPreferences as UserPreferences)
          : undefined;

      // Role is derived from app_metadata (server-controlled), never user_metadata.
      const authUser = mapSupabaseUserToShared(data.user, preferences ? { preferences } : undefined);
      setAuth(authUser, data.session);
      navigate(from, { replace: true });
    }
    setIsLoading(false);
  };

  const handleOAuthSignIn = async (provider: 'github' | 'google') => {
    const { error: oauthError } = await signInWithOAuth(provider);
    if (oauthError) setError(oauthError.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">Welcome back</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="p-3 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-400/10 border border-red-200 dark:border-red-400/20 rounded-lg">{error}</div>}
          
          <form onSubmit={handleLogin} className="space-y-4">
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required />
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-blue-600 focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-sm text-slate-700 dark:text-slate-300">Remember me</span>
            </label>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-slate-800"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-slate-500 dark:text-slate-400">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button 
              variant="outline" 
              onClick={() => handleOAuthSignIn('github')} 
              disabled={isLoading}
            >
              <Github className="w-4 h-4 mr-2" /> GitHub
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleOAuthSignIn('google')} 
              disabled={isLoading}
            >
              <Chrome className="w-4 h-4 mr-2" /> Google
            </Button>
          </div>

          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            No account? <Link to="/register" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">Sign up</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;


