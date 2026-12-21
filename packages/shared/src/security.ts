// TechQuest Shared Security Module
// ============================================================================
// Client-side security utilities: rate limiting for auth endpoints and
// session timeout / inactivity tracking.
// Used by web, desktop, and mobile apps.

// ============================================================================
// Rate Limiting
// ============================================================================

export interface RateLimitConfig {
  /** Maximum number of failed attempts allowed within the window */
  maxAttempts: number;
  /** Time window in milliseconds during which attempts are counted */
  windowMs: number;
  /** Lockout duration in milliseconds after maxAttempts is exceeded */
  lockoutMs: number;
}

export const DEFAULT_RATE_LIMIT_CONFIG: RateLimitConfig = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000, // 15 minutes
  lockoutMs: 30 * 60 * 1000, // 30 minutes lockout
};

export interface RateLimitState {
  attempts: number;
  firstAttemptTime: number;
  lockedOutUntil: number;
}

const RATE_LIMIT_STORAGE_KEY = 'techquest-ratelimit';

function getRateLimitStorageKey(identifier: string): string {
  return `${RATE_LIMIT_STORAGE_KEY}:${identifier}`;
}

export function getRateLimitState(
  identifier: string
): RateLimitState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(getRateLimitStorageKey(identifier));
    if (!raw) return null;
    return JSON.parse(raw) as RateLimitState;
  } catch {
    return null;
  }
}

export function saveRateLimitState(
  identifier: string,
  state: RateLimitState
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      getRateLimitStorageKey(identifier),
      JSON.stringify(state)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearRateLimitState(identifier: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getRateLimitStorageKey(identifier));
  } catch {
    // Ignore
  }
}

/**
 * Records a failed authentication attempt for the given identifier (e.g. email).
 * Returns whether the attempt is still allowed and how long until the lockout expires.
 */
export function recordFailedAttempt(
  identifier: string,
  config: RateLimitConfig = DEFAULT_RATE_LIMIT_CONFIG
): {
  allowed: boolean;
  remainingLockoutMs: number;
  attemptsLeft: number;
} {
  const now = Date.now();
  let state = getRateLimitState(identifier);

  // If currently locked out, check if lockout has expired
  if (state && state.lockedOutUntil > now) {
    return {
      allowed: false,
      remainingLockoutMs: state.lockedOutUntil - now,
      attemptsLeft: 0,
    };
  }

  // If lockout expired or no state, reset and start fresh
  if (!state || state.lockedOutUntil <= now || now - state.firstAttemptTime > config.windowMs) {
    state = {
      attempts: 1,
      firstAttemptTime: now,
      lockedOutUntil: 0,
    };
  } else {
    state.attempts += 1;
  }

  const attemptsLeft = Math.max(0, config.maxAttempts - state.attempts);

  if (state.attempts >= config.maxAttempts) {
    state.lockedOutUntil = now + config.lockoutMs;
    saveRateLimitState(identifier, state);
    return {
      allowed: false,
      remainingLockoutMs: config.lockoutMs,
      attemptsLeft: 0,
    };
  }

  saveRateLimitState(identifier, state);
  return {
    allowed: true,
    remainingLockoutMs: 0,
    attemptsLeft,
  };
}

/**
 * Clears the rate limit state for a successful authentication.
 * Call this after a successful login/register so the counter resets.
 */
export function recordSuccessfulAuth(identifier: string): void {
  clearRateLimitState(identifier);
}

/**
 * Checks whether the identifier is currently rate-limited without recording
 * a new attempt. Useful for displaying a "try again in X minutes" message.
 */
export function isRateLimited(
  identifier: string,
  config: RateLimitConfig = DEFAULT_RATE_LIMIT_CONFIG
): { limited: boolean; remainingLockoutMs: number; attemptsLeft: number } {
  const now = Date.now();
  const state = getRateLimitState(identifier);

  if (!state) {
    return { limited: false, remainingLockoutMs: 0, attemptsLeft: config.maxAttempts };
  }

  // Lockout expired — treat as fresh
  if (state.lockedOutUntil > 0 && state.lockedOutUntil <= now) {
    // Window may have also expired; reset if so
    if (now - state.firstAttemptTime > config.windowMs) {
      return { limited: false, remainingLockoutMs: 0, attemptsLeft: config.maxAttempts };
    }
    // Lockout expired but window still active — allow with remaining attempts
    return {
      limited: false,
      remainingLockoutMs: 0,
      attemptsLeft: Math.max(0, config.maxAttempts - state.attempts),
    };
  }

  if (state.lockedOutUntil > now) {
    return {
      limited: true,
      remainingLockoutMs: state.lockedOutUntil - now,
      attemptsLeft: 0,
    };
  }

  return {
    limited: false,
    remainingLockoutMs: 0,
    attemptsLeft: Math.max(0, config.maxAttempts - state.attempts),
  };
}

// ============================================================================
// Session Timeout (Inactivity-based auto-logout)
// ============================================================================

export interface SessionTimeoutConfig {
  /** Inactivity duration in milliseconds before auto-logout */
  inactivityTimeoutMs: number;
}

export const DEFAULT_SESSION_TIMEOUT_CONFIG: SessionTimeoutConfig = {
  inactivityTimeoutMs: 30 * 60 * 1000, // 30 minutes
};

export interface SessionTimeoutManager {
  /** Reset the inactivity timer (call on user activity) */
  reset: () => void;
  /** Start monitoring for inactivity */
  start: () => void;
  /** Stop monitoring */
  stop: () => void;
  /** Fully teardown listeners */
  destroy: () => void;
  /** Get remaining time before timeout in ms */
  getTimeRemaining: () => number;
};

const ACTIVITY_EVENTS = [
  'mousedown',
  'mousemove',
  'keypress',
  'keydown',
  'keyup',
  'click',
  'scroll',
  'touchstart',
  'touchmove',
];

/**
 * Creates a session timeout manager that calls `onTimeout` after
 * `config.inactivityTimeoutMs` of user inactivity.
 *
 * Automatically resets on standard user activity events.
 * Only works in a browser environment.
 */
export function createSessionTimeoutManager(
  config: SessionTimeoutConfig,
  onTimeout: () => void
): SessionTimeoutManager {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastActivity = Date.now();

  const scheduleTimeout = (): void => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    const elapsed = Date.now() - lastActivity;
    const remaining = Math.max(0, config.inactivityTimeoutMs - elapsed);
    timeoutId = setTimeout(() => {
      timeoutId = null;
      onTimeout();
    }, remaining);
  };

  const handleActivity = (): void => {
    lastActivity = Date.now();
    scheduleTimeout();
  };

  const reset = (): void => {
    lastActivity = Date.now();
    scheduleTimeout();
  };

  const start = (): void => {
    lastActivity = Date.now();
    scheduleTimeout();
    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true });
    });
  };

  const stop = (): void => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
    ACTIVITY_EVENTS.forEach((event) => {
      window.removeEventListener(event, handleActivity);
    });
  };

  const destroy = (): void => {
    stop();
  };

  const getTimeRemaining = (): number => {
    const elapsed = Date.now() - lastActivity;
    return Math.max(0, config.inactivityTimeoutMs - elapsed);
  };

  // Initialize on creation
  start();

  return { reset, start, stop, destroy, getTimeRemaining };
}

// ============================================================================
// Password strength (re-exported convenience with length bounds)
// ============================================================================

export { validatePassword } from './auth';

