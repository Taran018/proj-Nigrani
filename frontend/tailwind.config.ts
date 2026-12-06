import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      colors: {
        background: 'var(--background)',
        card: 'var(--card)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-muted': 'var(--text-muted)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        accent: 'var(--accent)',
        'accent-dark': 'var(--accent-dark)',
        'accent-light': 'var(--accent-light)',
        success: 'var(--success)',
        'success-bg': 'var(--success-bg)',
        'success-border': 'var(--success-border)',
        warning: 'var(--warning)',
        'warning-bg': 'var(--warning-bg)',
        'warning-border': 'var(--warning-border)',
        danger: 'var(--danger)',
        'danger-bg': 'var(--danger-bg)',
        'danger-border': 'var(--danger-border)',
        /* Landing Page Design System Tokens (scoped `lp-*`) */
        'lp-forest': 'var(--lp-forest)',
        'lp-forest-dark': 'var(--lp-forest-dark)',
        'lp-ivory': 'var(--lp-ivory)',
        'lp-ivory-alt': 'var(--lp-ivory-alt)',
        'lp-white': 'var(--lp-white)',
        'lp-gold': 'var(--lp-gold)',
        'lp-text-primary': 'var(--lp-text-primary)',
        'lp-text-secondary': 'var(--lp-text-secondary)',
        'lp-text-muted': 'var(--lp-text-muted)',
        'lp-border': 'var(--lp-border)',
        'lp-border-strong': 'var(--lp-border-strong)',
        'lp-success': 'var(--lp-success)',
        'lp-warning': 'var(--lp-warning)',
        'lp-error': 'var(--lp-error)',
      },
      borderRadius: {
        'lp-sm': 'var(--lp-radius-sm)',
        'lp-md': 'var(--lp-radius-md)',
        'lp-lg': 'var(--lp-radius-lg)',
      },
      boxShadow: {
        'lp-subtle': 'var(--lp-shadow-subtle)',
        'lp-card': 'var(--lp-shadow-card)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
      },
    },
  },
  plugins: [
    typography,
  ],
};

export default config;