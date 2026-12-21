import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input } from '@techquest/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { signUp, signInWithOAuth } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { validatePassword, isRateLimited, recordFailedAttempt, recordSuccessfulAuth, mapSupabaseUserToShared } from '@techquest/shared';

export const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    // Password strength validation using shared validatePassword (min 8, max 64, upper/lower/number/special)
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.errors[0]);
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    // Rate limiting: check if email is blocked before attempting registration
    const rateLimit = isRateLimited(email);
    if (rateLimit.limited) {
      const minutes = Math.ceil(rateLimit.remainingLockoutMs / 60000);
      setError(`Too many registration attempts. Try again in ${minutes} minute(s).`);
      setLoading(false);
      return;
    }

    try {
      const { data, error: signUpError } = await signUp(email, password, username);

      if (signUpError) {
        // Record failed attempt for rate limiting
        const result = recordFailedAttempt(email);
        if (!result.allowed) {
          const minutes = Math.ceil(result.remainingLockoutMs / 60000);
          setError(`Too many registration attempts. Try again in ${minutes} minute(s).`);
        } else {
          setError(signUpError.message || 'Registration failed. Please try again.');
        }
        setLoading(false);
        return;
      }

      const user = data.user;
      const session = data.session;

      if (!user) {
        setError('No user returned. Please check your email for confirmation.');
        setLoading(false);
        return;
      }

      // Successful auth — clear rate limit counter
      recordSuccessfulAuth(email);

      if (session) {
        const sharedUser = mapSupabaseUserToShared(user);
        setAuth(sharedUser, session);
        navigate('/dashboard', { replace: true });
      } else {
        setError('Account created! Please check your email to confirm your account before logging in.');
        setLoading(false);
        navigate('/login');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      setLoading(false);
    }
  };

  const handleOAuth = async (provider: 'github' | 'google') => {
    setError(null);
    setLoading(true);
    try {
      const { error: supabaseError } = await signInWithOAuth(provider);
      if (supabaseError) {
        setError(supabaseError.message || `Failed to sign in with ${provider}.`);
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Join TechQuest</CardTitle>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Start your tech learning adventure today</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Username
              </label>
              <Input
                id="username"
                type="text"
                placeholder="Choose a username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="flex items-start gap-2">
              <input type="checkbox" id="terms" className="rounded border-slate-300 mt-1" required disabled={loading} />
              <label htmlFor="terms" className="text-sm text-slate-600 dark:text-slate-400">
                I agree to the <Link to="/terms" className="text-blue-600 hover:underline">Terms of Service</Link> and <Link to="/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link>
              </label>
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400">Or continue with</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => handleOAuth('github')}
              disabled={loading}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              GitHub
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => handleOAuth('google')}
              disabled={loading}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.333,0-6.033-2.247-6.033-5.031c0-2.822,2.727-5.072,6.077-5.072c1.733,0,3.112,0.638,4.137,1.569l2.989-2.992C19.668,3.697,17.376,2.597,14.688,2.597c-4.922,0-8.91,4.032-8.91,8.987c0,4.913,3.977,8.937,8.882,8.937c4.982,0,8.973-4.027,8.973-8.987c0-2.502-1.042-4.666-2.73-6.213H12.545z"/></svg>
              Google
            </Button>
          </div>
          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
            Already have an account? <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterPage;


