import { createClient, SupabaseClient, type User, type Session, type AuthChangeEvent, type Provider } from '@supabase/supabase-js';

// Supabase configuration - these should be set via environment variables
const getEnv = (key: string, defaultValue: string): string => {
  // Vite adds env to import.meta
  return (import.meta.env?.[key] as string | undefined) || defaultValue;
};

const SUPABASE_URL = getEnv('VITE_SUPABASE_URL', 'http://localhost:54321');
const SUPABASE_ANON_KEY = getEnv('VITE_SUPABASE_ANON_KEY', 'your-anon-key');

// Create Supabase client (untyped for flexibility)
export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Auth state helpers
export const getCurrentUser = async (): Promise<User | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const getCurrentSession = async (): Promise<Session | null> => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

export const signUp = async (email: string, password: string, username: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signInWithOAuth = async (provider: 'github' | 'google' | 'discord') => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provider as Provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        // Add additional query params if needed
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });
  return { data, error };
};

// Check if provider is enabled (for testing purposes)
// Note: getProviderConfig is not available in the current Supabase client
export const checkOAuthProviderEnabled = async (_provider: 'github' | 'google' | 'discord'): Promise<boolean> => {
  try {
    // const { data, error } = await supabase.auth.getProviderConfig(provider as Provider);
    // return !error && data?.enabled === true;
    return false; // Fallback
  } catch {
    return false;
  }
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const resetPassword = async (email: string) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });
  return { data, error };
};

export const updatePassword = async (password: string) => {
  const { data, error } = await supabase.auth.updateUser({ password });
  return { data, error };
};

// Auth state listener
export const onAuthStateChange = (callback: (event: AuthChangeEvent, session: Session | null) => void) => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(callback);
  return subscription;
};