/**
 * TechQuest Design Tokens
 * ============================================================================
 * Single source of truth for all design decisions across web and desktop.
 * Import these tokens directly or use the Tailwind theme extension.
 */

// ============================================================================
// Color Palette
// ============================================================================

export const colors = {
  primary: { 50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#fb923c', 500: '#f97316', 600: '#ea580c', 700: '#c2410c', 800: '#9a3412', 900: '#7c2d12' },
  secondary: { 50: '#f0f4ff', 100: '#e0e7ff', 200: '#c7d2fe', 300: '#a5b4fc', 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca', 800: '#3730a3', 900: '#312e81' },
  accent: { 50: '#fdf4ff', 100: '#fae8ff', 200: '#f5d0fe', 300: '#f0abfc', 400: '#e879f9', 500: '#d946ef', 600: '#c026d3', 700: '#a21caf', 800: '#86198f', 900: '#701a75' },
  slate: { 50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#94a3b8', 500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a', 950: '#020617' },
  success: { 50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac', 400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d', 800: '#166534', 900: '#14532d' },
  warning: { 50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d', 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309', 800: '#92400e', 900: '#78350f' },
  error: { 50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5', 400: '#f87171', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c', 800: '#991b1b', 900: '#7f1d1d' },
  info: { 50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8', 800: '#1e40af', 900: '#1e3a8a' },
} as const;

export const cssVariables = {
  light: { '--color-primary': '24 95% 53%', '--color-primary-foreground': '0 0% 100%', '--color-secondary': '210 40% 96.1%', '--color-secondary-foreground': '222.2 47.4% 11.2%', '--color-muted': '210 40% 96.1%', '--color-muted-foreground': '215.4 16.3% 46.9%', '--color-accent': '210 40% 96.1%', '--color-accent-foreground': '222.2 47.4% 11.2%', '--color-destructive': '0 84.2% 60.2%', '--color-destructive-foreground': '210 40% 98%', '--color-border': '214.3 31.8% 91.4%', '--color-input': '214.3 31.8% 91.4%', '--color-ring': '24 95% 53%', '--color-background': '0 0% 100%', '--color-foreground': '222.2 84% 4.9%', '--color-card': '0 0% 100%', '--color-card-foreground': '222.2 84% 4.9%', '--color-popover': '0 0% 100%', '--color-popover-foreground': '222.2 84% 4.9%' },
  dark: { '--color-primary': '24 95% 53%', '--color-primary-foreground': '222.2 47.4% 11.2%', '--color-secondary': '217.2 32.6% 17.5%', '--color-secondary-foreground': '210 40% 98%', '--color-muted': '217.2 32.6% 17.5%', '--color-muted-foreground': '215 20.2% 65.1%', '--color-accent': '217.2 32.6% 17.5%', '--color-accent-foreground': '210 40% 98%', '--color-destructive': '0 62.8% 30.6%', '--color-destructive-foreground': '210 40% 98%', '--color-border': '217.2 32.6% 17.5%', '--color-input': '217.2 32.6% 17.5%', '--color-ring': '24 95% 53%', '--color-background': '222.2 84% 4.9%', '--color-foreground': '210 40% 98%', '--color-card': '222.2 84% 4.9%', '--color-card-foreground': '210 40% 98%', '--color-popover': '222.2 84% 4.9%', '--color-popover-foreground': '210 40% 98%' },
} as const;

export const fontFamily = { sans: ['Space Grotesk', 'system-ui', '-apple-system', 'sans-serif'], mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'], display: ['Space Grotesk', 'system-ui', '-apple-system', 'sans-serif'] } as const;

export const fontSize = { xs: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.025em' }], sm: ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.025em' }], base: ['1rem', { lineHeight: '1.5rem', letterSpacing: '0' }], lg: ['1.125rem', { lineHeight: '1.75rem', letterSpacing: '0' }], xl: ['1.25rem', { lineHeight: '1.75rem', letterSpacing: '0' }], '2xl': ['1.5rem', { lineHeight: '2rem', letterSpacing: '0' }], '3xl': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '0' }], '4xl': ['2.25rem', { lineHeight: '2.5rem', letterSpacing: '-0.025em' }], '5xl': ['3rem', { lineHeight: '1', letterSpacing: '-0.025em' }], '6xl': ['3.75rem', { lineHeight: '1', letterSpacing: '-0.025em' }] } as const;

export const fontWeight = { normal: '400', medium: '500', semibold: '600', bold: '700' } as const;

export const spacing = { 0: '0', 1: '0.25rem', 2: '0.5rem', 3: '0.75rem', 4: '1rem', 5: '1.25rem', 6: '1.5rem', 8: '2rem', 10: '2.5rem', 12: '3rem', 16: '4rem', 20: '5rem', 24: '6rem', 32: '8rem' } as const;

export const borderRadius = { none: '0', sm: '0.25rem', DEFAULT: '0.375rem', md: '0.5rem', lg: '0.75rem', xl: '1rem', '2xl': '1.5rem', full: '9999px' } as const;

export const boxShadow = { sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)', DEFAULT: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)', md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)', inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)', none: 'none', elevation: { 1: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)', 2: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', 3: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', 4: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', 5: '0 25px 50px -12px rgb(0 0 0 / 0.25)' } } as const;

export const transitionDuration = { 75: '75ms', 100: '100ms', 150: '150ms', 200: '200ms', 300: '300ms', 500: '500ms', 700: '700ms', 1000: '1000ms' } as const;
export const transitionTimingFunction = { DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)', linear: 'linear', in: 'cubic-bezier(0.4, 0, 1, 1)', out: 'cubic-bezier(0, 0, 0.2, 1)', inOut: 'cubic-bezier(0.4, 0, 0.2, 1)' } as const;
export const animation = { 'fade-in': 'fadeIn 200ms ease-out', 'fade-out': 'fadeOut 200ms ease-in', 'slide-up': 'slideUp 300ms ease-out', 'slide-down': 'slideDown 300ms ease-out', 'slide-left': 'slideLeft 300ms ease-out', 'slide-right': 'slideRight 300ms ease-out', 'scale-in': 'scaleIn 200ms ease-out', 'scale-out': 'scaleOut 200ms ease-in', 'spin': 'spin 1s linear infinite', 'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite', 'bounce': 'bounce 1s infinite', 'ping': 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' } as const;
export const keyframes = { fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } }, fadeOut: { '0%': { opacity: '1' }, '100%': { opacity: '0' } }, slideUp: { '0%': { transform: 'translateY(10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } }, slideDown: { '0%': { transform: 'translateY(-10px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } }, slideLeft: { '0%': { transform: 'translateX(10px)', opacity: '0' }, '100%': { transform: 'translateX(0)', opacity: '1' } }, slideRight: { '0%': { transform: 'translateX(-10px)', opacity: '0' }, '100%': { transform: 'translateX(0)', opacity: '1' } }, scaleIn: { '0%': { transform: 'scale(0.95)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } }, scaleOut: { '0%': { transform: 'scale(1)', opacity: '1' }, '100%': { transform: 'scale(0.95)', opacity: '0' } }, spin: { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } }, pulse: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.5' } }, bounce: { '0%, 100%': { transform: 'translateY(-25%)', animationTimingFunction: 'cubic-bezier(0.8, 0, 1, 1)' }, '50%': { transform: 'translateY(0)', animationTimingFunction: 'cubic-bezier(0, 0, 0.2, 1)' } } } as const;

export const zIndex = { hide: -1, auto: 'auto', base: 0, dropdown: 1000, sticky: 1100, banner: 1200, overlay: 1300, modal: 1400, popover: 1500, toast: 1600, tooltip: 1700, max: 9999 } as const;

export const breakpoints = { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' } as const;

export const componentTokens = { button: { height: { sm: '2.25rem', DEFAULT: '2.5rem', lg: '2.75rem', icon: '2.5rem' }, padding: { sm: '0.75rem 1rem', DEFAULT: '0.75rem 1.5rem', lg: '0.875rem 2rem', icon: '0.75rem' }, borderRadius: borderRadius.md, fontSize: { sm: '0.875rem', DEFAULT: '0.875rem', lg: '1rem' }, fontWeight: fontWeight.medium }, input: { height: '2.5rem', padding: '0 0.75rem', borderRadius: borderRadius.md, fontSize: '0.875rem', borderWidth: '1px' }, card: { borderRadius: borderRadius.xl, borderWidth: '1px', padding: '1.5rem' }, badge: { height: '1.25rem', padding: '0 0.625rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: fontWeight.semibold } } as const;

export type ColorScale = typeof colors.primary;
export type ColorPalette = typeof colors;
export type FontFamily = typeof fontFamily;
export type FontSize = typeof fontSize;
export type Spacing = typeof spacing;
export type BorderRadius = typeof borderRadius;
export type BoxShadow = typeof boxShadow;
export type TransitionDuration = typeof transitionDuration;
export type Animation = typeof animation;
export type ZIndex = typeof zIndex;
export type Breakpoints = typeof breakpoints;
export type ComponentTokens = typeof componentTokens;

export function createTailwindTheme() {
  return {
    colors: {
      primary: colors.primary,
      secondary: colors.secondary,
      accent: colors.accent,
      slate: colors.slate,
      success: colors.success,
      warning: colors.warning,
      error: colors.error,
      info: colors.info,
      border: 'hsl(var(--border))',
      input: 'hsl(var(--input))',
      ring: 'hsl(var(--ring))',
      background: 'hsl(var(--background))',
      foreground: 'hsl(var(--foreground))',
      destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
      muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
      popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
      card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
    },
    fontFamily,
    fontSize,
    fontWeight,
    spacing,
    borderRadius,
    boxShadow,
    transitionDuration,
    transitionTimingFunction,
    animation,
    keyframes,
    zIndex,
    screens: breakpoints,
  };
}