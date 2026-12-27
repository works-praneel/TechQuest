import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input } from '@techquest/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';
import { signUp, signInWithOAuth } from '../lib/supabase';
import { Github, Chrome } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { mapSupabaseUserToShared, validatePassword, isRateLimited, recordFailedAttempt, recordSuccessfulAuth } from '@techquest/shared';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore(state => state.setAuth);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Password strength validation using shared validatePassword (min 8, max 64, upper/lower/number/special)
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      setError(passwordValidation.errors[0]);
      setIsLoading(false);
      return;
    }

    // Rate limiting: check if email is blocked before attempting registration
    const rateLimit = isRateLimited(email);
    if (rateLimit.limited) {
      const minutes = Math.ceil(rateLimit.remainingLockoutMs / 60000);
      setError(`Too many registration attempts. Try again in ${minutes} minute(s).`);
      setIsLoading(false);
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
        setIsLoading(false);
        return;
      }

      const user = data.user;
      const session = data.session;

      if (!user) {
        setError('No user returned. Please check your email for confirmation.');
        setIsLoading(false);
        return;
      }

      // Successful auth — clear rate limit counter
      recordSuccessfulAuth(email);

      // If email confirmation is required, session may be null
      if (session) {
        const sharedUser = mapSupabaseUserToShared(user);
        setAuth(sharedUser, session);
        navigate('/dashboard', { replace: true });
      } else {
        setError('Account created! Please check your email to confirm your account before logging in.');
        setIsLoading(false);
        navigate('/login');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      setIsLoading(false);
    }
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
          <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">Join TechQuest</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="p-3 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-400/10 border border-red-200 dark:border-red-400/20 rounded-lg">{error}</div>}
          <form onSubmit={handleRegister} className="space-y-4">
            <Input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" required />
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required />
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required />
            <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm Password" required />
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200 dark:border-slate-800"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-card px-2 text-slate-500 dark:text-slate-400">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" onClick={() => handleOAuthSignIn('github')}>
              <Github className="w-4 h-4 mr-2" /> GitHub
            </Button>
            <Button variant="outline" onClick={() => handleOAuthSignIn('google')}>
              <Chrome className="w-4 h-4 mr-2" /> Google
            </Button>
          </div>

          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Already have an account? <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterPage;


