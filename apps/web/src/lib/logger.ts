export const logger = {
  info: (message: string, meta?: Record<string, any>) => {
    if (import.meta.env.DEV) {
      console.log(`[INFO] ${message}`, meta || '');
    }
  },
  warn: (message: string, meta?: Record<string, any>) => {
    console.warn(`[WARN] ${message}`, meta || '');
  },
  error: (message: string, error?: unknown, meta?: Record<string, any>) => {
    console.error(`[ERROR] ${message}`, error || '', meta || '');
    // In production, integrate with Sentry/LogRocket here
  },
  trackAction: (action: string, userId?: string, meta?: Record<string, any>) => {
    if (import.meta.env.DEV) {
      console.log(`[ACTION] ${action}`, { userId, ...meta });
    }
  }
};
