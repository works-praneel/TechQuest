import { Brain, Loader2 } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      <div className="text-center space-y-6">
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-blue-500 rounded-full animate-spin border-t-transparent" />
          <Brain className="absolute inset-0 w-12 h-12 mx-auto my-auto text-blue-600 dark:text-blue-400" />
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold gradient-text">TechQuest</h1>
          <p className="text-slate-600 dark:text-slate-400">Loading your adventure...</p>
        </div>

        <div className="flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin" />
          <span className="text-sm text-slate-600 dark:text-slate-400">Initializing game systems</span>
        </div>
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center space-y-4">
        <div className="relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 border-3 border-blue-500/20 rounded-full" />
          <div className="absolute inset-0 border-3 border-blue-500 rounded-full animate-spin border-t-transparent" />
          <Brain className="absolute inset-0 w-8 h-8 mx-auto my-auto text-blue-600 dark:text-blue-400" />
        </div>
        <p className="text-slate-600 dark:text-slate-400">Loading...</p>
      </div>
    </div>
  );
}

export function InlineLoader({ size = 'w-5 h-5', className = '' }: { size?: string; className?: string }) {
  return (
    <Loader2 className={`${size} text-blue-600 dark:text-blue-400 animate-spin ${className}`} aria-hidden="true" />
  );
}
