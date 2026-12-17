import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import { Layout } from './components/Layout';
import { LoadingScreen } from './components/LoadingScreen';
import { useAuthStore } from './store/authStore';
import { supabase } from './lib/supabase';

// Lazy load pages for code splitting
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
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

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

function App() {
  const syncWithSupabase = useAuthStore(state => state.syncWithSupabase);

  useEffect(() => {
    // Initialize session and listen for changes
    syncWithSupabase();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, _session) => {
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
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        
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
