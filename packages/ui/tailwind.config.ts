import type { Config } from 'tailwindcss';
import { createTailwindTheme } from './src/design-tokens';

const theme = createTailwindTheme();

const config: Config = {
  darkMode: 'class',
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    '../../apps/web/src/**/*.{js,ts,jsx,tsx}',
    '../../apps/desktop/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      ...theme,
      // Override specific values if needed
      colors: {
        ...theme.colors,
        // Ensure primary uses CSS variables for dark mode support
        primary: {
          ...theme.colors.primary,
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
      },
      fontFamily: {
        sans: theme.fontFamily.sans,
        mono: theme.fontFamily.mono,
        display: theme.fontFamily.display,
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
};

export default config;