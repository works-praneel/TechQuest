import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input } from '@techquest/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { useAuthStore } from '../store/authStore';
import { signUp, signInWithOAuth } from '../lib/supabase';
import { Github, Chrome } from 'lucide-react';
import { mapSupabaseUserToShared } from '@techquest/shared';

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

    // Password strength validation: 16+ chars, upper, lower, number, special
    if (password.length < 16) {
      setError('Password must be at least 16 characters long.');
      setIsLoading(false);
      return;
    }
    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter.');
      setIsLoading(false);
      return;
    }
    if (!/[a-z]/.test(password)) {
      setError('Password must contain at least one lowercase letter.');
      setIsLoading(false);
      return;
    }
    if (!/[0-9]/.test(password)) {
      setError('Password must contain at least one number.');
      setIsLoading(false);
      return;
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      setError('Password must contain at least one special character.');
      setIsLoading(false);
      return;
    }

    try {
      const { data, error: signUpError } = await signUp(email, password, username);

      if (signUpError) {
        setError(signUpError.message || 'Registration failed. Please try again.');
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
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <Card className="w-full max-w-md bg-slate-900 border-slate-800 text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Join TechQuest</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && <div className="p-3 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg">{error}</div>}
          <form onSubmit={handleRegister} className="space-y-4">
            <Input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" required className="bg-slate-800 border-slate-700" />
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required className="bg-slate-800 border-slate-700" />
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required className="bg-slate-800 border-slate-700" />
            <Input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Confirm Password" required className="bg-slate-800 border-slate-700" />
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-500" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create Account'}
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
            <Button variant="outline" onClick={() => handleOAuthSignIn('google')} className="border-slate-800 bg-slate-800/50 hover:bg-slate-800">
              <Chrome className="w-4 h-4 mr-2" /> Google
            </Button>
          </div>

          <p className="text-center text-sm text-slate-400">
            Already have an account? <Link to="/login" className="text-blue-400 hover:underline">Sign in</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterPage;


