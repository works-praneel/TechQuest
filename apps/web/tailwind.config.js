/** @type {import('tailwindcss').Config} */
import sharedConfig from '@techquest/ui/tailwind.config';

export default {
  ...sharedConfig,
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    ...sharedConfig.theme,
    extend: {
      ...sharedConfig.theme.extend,
      // Web-specific overrides if needed
    },
  },
  plugins: [],
}