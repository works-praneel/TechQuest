import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

export const AuthCallbackPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const { data, error: callbackError } = await supabase.auth.getSession();

        if (callbackError) {
          setError(callbackError.message);
          setLoading(false);
          return;
        }

        const session = data.session;
        if (session && session.user) {
          const { mapSupabaseUserToShared } = await import('@techquest/shared');
          const sharedUser = mapSupabaseUserToShared(session.user);
          setAuth(sharedUser, session);
          navigate('/dashboard', { replace: true });
        } else {
          setError('No active session found. Please log in.');
          navigate('/login', { replace: true });
        }
      } catch (err: any) {
        setError(err.message || 'An unexpected error occurred.');
      } finally {
        setLoading(false);
      }
    };

    handleCallback();
  }, [navigate, setAuth]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
          {loading ? 'Processing...' : error ? 'Authentication Failed' : 'Success'}
        </h1>
        {error && <p className="text-red-500 dark:text-red-400">{error}</p>}
        {!loading && !error && <p className="text-slate-600 dark:text-slate-400">Redirecting to dashboard...</p>}
      </div>
    </div>
  );
};

export default AuthCallbackPage;