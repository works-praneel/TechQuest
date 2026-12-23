import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@techquest/ui';
import { motion } from 'framer-motion';

import { useAuthStore } from '../store/authStore';
import { Sun, Moon } from 'lucide-react';

const heroVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme } = useAuthStore();

  useEffect(() => {
    // Apply theme on mount
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white">TechQuest</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <Link to="/subjects" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors">Subjects</Link>
            <Link to="/pricing" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors">Pricing</Link>
            <Link to="/about" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors">About</Link>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/login" className="text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors hidden sm:block">Log in</Link>
            <Link to="/register" className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">Get Started Free</Link>
          </div>
        </nav>
      </header>

      <main className="pt-16">
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <motion.div variants={heroVariants} initial="hidden" animate="visible" className="mb-8">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium border border-blue-200 dark:border-blue-800">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                New: Agentic AI & Gen AI modules now available
              </span>
            </motion.div>

            <motion.h1 variants={heroVariants} initial="hidden" animate="visible" transition={{ delay: 0.2 }} className="text-4xl sm:text-5xl lg:text-7xl font-bold text-slate-900 dark:text-white tracking-tight leading-tight mb-6">
              Learn <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Tech Skills</span> by Playing Games
            </motion.h1>

            <motion.p variants={heroVariants} initial="hidden" animate="visible" transition={{ delay: 0.4 }} className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed">
              Master 15+ domains — Blockchain, IoT, Cyber Security, DevOps, AI, System Design, and more — through interactive RPGs, simulations, and real-world projects. No boring tutorials. Just pure gameplay.
            </motion.p>
            <motion.div variants={heroVariants} initial="hidden" animate="visible" transition={{ delay: 0.6 }} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link to="/register">
                <Button size="lg" className="w-full sm:w-auto px-8 py-4 text-lg gap-2" rightIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                  </svg>
                }>
                  Start Your Quest Free
                </Button>
              </Link>
              <Link to="/subjects">
                <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 py-4 text-lg border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
                  Explore Subjects
                </Button>
              </Link>
            </motion.div>

            <motion.div variants={heroVariants} initial="hidden" animate="visible" transition={{ delay: 0.8 }} className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                <span>14-day free trial</span>
              </div>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                <span>Cancel anytime</span>
              </div>
            </motion.div>
          </div>

          <motion.div variants={heroVariants} initial="hidden" animate="visible" transition={{ delay: 1, duration: 1 }} className="mt-16 relative">
            <div className="aspect-video max-w-4xl mx-auto bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-blue-900/20 dark:via-purple-900/20 dark:to-pink-900/20 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-200/50 via-transparent to-purple-200/50 dark:from-blue-800/30 dark:via-transparent dark:to-purple-800/30"></div>
              <div className="relative z-10 p-8 text-center">
                <div className="flex items-center justify-center mb-6">
                  <div className="relative">
                    <div className="text-7xl mb-2">🎮</div>
                    <div className="absolute -top-4 -right-4 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-xs">🚀</span>
                    </div>
                    <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center shadow-lg">
                      <span className="text-xs">💎</span>
                    </div>
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Interactive Game Preview</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm mb-4">Choose your adventure:</p>
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-4">
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-700 dark:text-blue-300">RPG Mode</span>
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded-full text-green-700 dark:text-green-300">Simulation</span>
                  <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-full text-purple-700 dark:text-purple-300">TestLab</span>
                  <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 rounded-full text-amber-700 dark:text-amber-300">Puzzle</span>
                  <span className="px-2 py-1 bg-pink-100 dark:bg-pink-900/30 rounded-full text-pink-700 dark:text-pink-300">Prompt Engineering</span>
                </div>
                <Link to="/subjects" className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
                  Explore Subjects
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                  </svg>
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-700 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">TechQuest</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">Master tech skills through interactive learning. No boring tutorials. Just pure gameplay.</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Product</h3>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400 text-sm">
                <li><Link to="/subjects" className="hover:text-blue-600 dark:hover:text-white transition-colors">Subjects</Link></li>
                <li><Link to="/pricing" className="hover:text-blue-600 dark:hover:text-white transition-colors">Pricing</Link></li>
                <li><Link to="/about" className="hover:text-blue-600 dark:hover:text-white transition-colors">About</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Legal</h3>
              <ul className="space-y-2 text-slate-600 dark:text-slate-400 text-sm">
                <li><Link to="/terms" className="hover:text-blue-600 dark:hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="/privacy" className="hover:text-blue-600 dark:hover:text-white transition-colors">Privacy Policy</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Connect</h3>
              <div className="flex gap-4">
                <a href="https://github.com/techquest" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C-4.422 18.07-3.633 17.7-3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02-.005 2.047.138 3.006.404 1.617-1.552 3.247-1.23 3.247-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.623-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                  GitHub
                </a>
                <a href="https://twitter.com/techquestapp" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 00-2.605.816 4.11 4.11 0 00-7.465 4.043A8.35 8.35 0 012 18.228a11.616 11.616 0 006.29 1.84c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 00-2.605.816 4.11 4.11 0 00-7.465 4.043A8.35 8.35 0 012 18.228a11.616 11.616 0 006.29 1.84c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53"/></svg>
                  Follow us
                </a>
                <a href="https://discord.gg/techquest" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-colors flex items-center gap-2">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M13.247 5.84c.845.749 1.328 1.797 1.328 2.946s-.483 2.197-1.328 2.947c-.846.749-1.328 1.796-1.328 2.946s.483 2.197 1.328 2.946c.845.75 1.328 1.797 1.328 2.946s-.483 2.196-1.328 2.945c-.845.75-1.328 1.796-1.328 2.945-.002 2.537-2.076 4.596-4.613 4.596s-4.611-2.059-4.611-4.596c0-1.15.482-2.196 1.328-2.945s.483-2.195 1.328-2.946c.845-1.15 1.328-2.197 1.328-2.946s-.483-2.197-1.328-2.947c-.845-.75-1.328-1.796-1.328-2.946S7.634 5.84 6.788 5.09C6.788 2.543 8.847.484 11.383.484c2.537 0 4.595 2.059 4.595 4.596 0 .001-.001.859-1.531.76"/></svg>
                  Join Community
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8">
            <p className="text-center text-slate-500 text-sm">&copy; 2024 TechQuest. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

