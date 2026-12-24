import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';

/**
 * Server-verified admin flag.
 *
 * The client-side role from app_metadata is treated as a fast path only and is
 * never trusted on its own. admin_has_access() reads auth.users with the
 * service-role/privileged context and returns false on any error, so the UI
 * fails closed.
 */
export function useServerAdminAccess() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (isAuthLoading || !isAuthenticated) {
      setIsAdmin(false);
      setIsChecking(false);
      setError(null);
      return;
    }

    setIsChecking(true);
    setError(null);

    supabase
      .rpc('admin_has_access')
      .then(({ data, error: rpcError }) => {
        if (cancelled) return;

        if (rpcError) {
          // Fail closed.
          setIsAdmin(false);
          setError('Unable to verify admin access.');
        } else {
          setIsAdmin(data === true);
        }
        setIsChecking(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, isAuthLoading]);

  return { isAdmin, isChecking, error };
}