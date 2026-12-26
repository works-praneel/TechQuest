import { Routes, Route, Navigate, useLocation, Outlet, NavLink } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { Layout } from './components/Layout';
import { LoadingScreen } from './components/LoadingScreen';
import { ThemeToggle, applyThemeClass } from './components/ThemeToggle';
import { useAuthStore } from './store/authStore';
import { supabase } from './lib/supabase';
import { useServerAdminAccess } from './hooks/useAdminAccess';
import { Badge, Button } from '@techquest/ui';
import { Shield } from 'lucide-react';

// Lazy load pages for code splitting
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const SubjectsListPage = lazy(() => import('./pages/SubjectsListPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const SubjectPage = lazy(() => import('./pages/SubjectPage'));
const SkillTreePage = lazy(() => import('./pages/SkillTreePage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const ChallengePage = lazy(() => import('./pages/ChallengePage'));
const ProjectPage = lazy(() => import('./pages/ProjectPage'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const BossBattlePage = lazy(() => import('./pages/BossBattlePage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const ProgressPage = lazy(() => import('./pages/ProgressPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const AuthCallbackPage = lazy(() => import('./pages/AuthCallbackPage'));

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isLoading = useAuthStore(state => state.isLoading);
  const location = useLocation();

  // During initial load, isAuthenticated may be undefined while Supabase session
  // is being verified. Only redirect to login if NOT loading AND not authenticated.
  if (isLoading) {
    // Still loading - render children (will be protected route or loading state)
    // The actual auth check happens in useEffect after initializeAuth completes
    return <>{children}</>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const { isAdmin, isChecking } = useServerAdminAccess();
  const location = useLocation();

  // Never render admin content before the server-side check completes, and
  // fail closed if the check errors (the hook reports isAdmin=false).
  if (isChecking) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="h-16 glass-strong border-b border-slate-200 dark:border-slate-700/50 flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white">Admin Panel</span>
            <Badge variant="default" className="bg-purple-600 text-white text-xs">Full Access</Badge>
          </div>
        </div>
        
        <nav className="flex items-center gap-2">
          <AdminNavLink to="/admin">Dashboard</AdminNavLink>
          <AdminNavLink to="/admin/users">Users</AdminNavLink>
          <AdminNavLink to="/admin/content">Content</AdminNavLink>
          <AdminNavLink to="/admin/analytics">Analytics</AdminNavLink>
          <AdminNavLink to="/admin/settings">Settings</AdminNavLink>
          <ThemeToggle />
          
          <Button variant="ghost" size="sm" onClick={() => useAuthStore.getState().logout()}>
            Logout
          </Button>
        </nav>
      </header>
      <main className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}

function AdminNavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => `px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
        isActive
          ? 'bg-purple-100 text-purple-800 dark:bg-purple-600/20 dark:text-purple-300'
          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800/50'
      }`}
    >
      {children}
    </NavLink>
  );
}

function App() {
  const syncWithSupabase = useAuthStore(state => state.syncWithSupabase);
  const theme = useAuthStore(state => state.theme);

  useEffect(() => {
    applyThemeClass(theme);
    if (theme !== 'system') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeClass('system');
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [theme]);

  useEffect(() => {
    // Initialize session and listen for changes
    syncWithSupabase();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        syncWithSupabase();
      }
      if (event === 'SIGNED_OUT') {
        useAuthStore.getState().logout();
      }
    });

    return () => subscription.unsubscribe();
  }, [syncWithSupabase]);

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/subjects" element={<SubjectsListPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        
        {/* Admin protected routes */}
        <Route element={<AdminProtectedRoute><AdminLayout /></AdminProtectedRoute>}>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<AdminDashboardPage />} />
          <Route path="/admin/content" element={<AdminDashboardPage />} />
          <Route path="/admin/analytics" element={<AdminDashboardPage />} />
          <Route path="/admin/settings" element={<AdminDashboardPage />} />
        </Route>
        
        {/* Protected routes */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/subject/:subjectId" element={<SubjectPage />} />
          <Route path="/subject/:subjectId/skill-tree" element={<SkillTreePage />} />
          <Route path="/subject/:subjectId/lesson/:nodeId" element={<LessonPage />} />
          <Route path="/subject/:subjectId/challenge/:nodeId" element={<ChallengePage />} />
          <Route path="/subject/:subjectId/project/:nodeId" element={<ProjectPage />} />
          <Route path="/subject/:subjectId/quiz/:nodeId" element={<QuizPage />} />
          <Route path="/subject/:subjectId/boss/:bossId" element={<BossBattlePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/progress" element={<ProgressPage />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
