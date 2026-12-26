import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button, Input } from '@techquest/ui';
import { Card, CardContent, CardHeader, CardTitle } from '@techquest/ui';
import { Shield, AlertCircle } from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as any)?.from?.pathname || '/admin';

  const enterAdmin = async () => {
    // Refresh the client session/store (including app_metadata) before entering.
    await useAuthStore.getState().syncWithSupabase();

    if (!useAuthStore.getState().isAuthenticated) {
      setError('Unable to load the admin session. Please try again.');
      return false;
    }

    navigate(from, { replace: true });
    return true;
  };

  const checkAndEnter = async () => {
    setError(null);
    setIsLoading(true);

    const { data, error: adminError } = await supabase.rpc('admin_has_access');

    if (adminError || data !== true) {
      // Fail closed: never grant access when the check errors or denies.
      await useAuthStore.getState().logout();
      setIsLoading(false);
      setError(
        adminError
          ? 'Unable to verify admin access. Please try again.'
          : 'Access denied.'
      );
      return;
    }

    const entered = await enterAdmin();
    setIsLoading(false);

    if (!entered) {
      setError('Unable to load the admin session. Please try again.');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !data.session) {
      setError('Invalid email or password.');
      setIsLoading(false);
      return;
    }

    await checkAndEnter();
  };

  useEffect(() => {
    let cancelled = false;

    const checkExistingSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (cancelled || !session) return;

      setIsLoading(true);
      const { data, error: adminError } = await supabase.rpc('admin_has_access');

      if (cancelled) return;

      if (adminError || data !== true) {
        await useAuthStore.getState().logout();
        setError(
          adminError
            ? 'Unable to verify admin access. Please try again.'
            : 'Access denied.'
        );
        setIsLoading(false);
        return;
      }

      const entered = await enterAdmin();
      setIsLoading(false);

      if (!entered) {
        setError('Unable to load the admin session. Please try again.');
      }
    };

    checkExistingSession();

    return () => {
      cancelled = true;
    };
    // enterAdmin is intentionally not a dependency: it only navigates/reads the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4 relative">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-600/20 flex items-center justify-center">
            <Shield className="w-6 h-6 text-purple-700 dark:text-purple-400" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">Admin Access</CardTitle>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">Secure admin panel access</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-400/10 border border-red-200 dark:border-red-400/20 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin Email"
              autoComplete="username"
              required
            />
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoComplete="current-password"
              required
            />
            <Button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              disabled={isLoading}
            >
              {isLoading ? 'Verifying...' : 'Sign In'}
            </Button>
          </form>
          <a
            href="/"
            className="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 text-center block pt-4 border-t border-slate-200 dark:border-slate-800"
          >
            ← Back to Home
          </a>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLoginPage;
