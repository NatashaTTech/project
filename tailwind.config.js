/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          light: 'rgba(var(--color-primary), 0.1)',
          DEFAULT: 'rgb(var(--color-primary))',
          dark: 'rgb(230, 86, 33)',
        },
        secondary: {
          light: 'rgba(var(--color-secondary), 0.1)',
          DEFAULT: 'rgb(var(--color-secondary))',
          dark: 'rgb(0, 62, 110)',
        },
        accent: {
          light: 'rgba(var(--color-accent), 0.1)',
          DEFAULT: 'rgb(var(--color-accent))',
          dark: 'rgb(230, 184, 77)',
        },
        success: {
          light: 'rgba(var(--color-success), 0.1)',
          DEFAULT: 'rgb(var(--color-success))',
          dark: 'rgb(47, 162, 95)',
        },
        warning: {
          light: 'rgba(var(--color-warning), 0.1)',
          DEFAULT: 'rgb(var(--color-warning))',
          dark: 'rgb(221, 148, 60)',
        },
        error: {
          light: 'rgba(var(--color-error), 0.1)',
          DEFAULT: 'rgb(var(--color-error))',
          dark: 'rgb(220, 76, 76)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Montserrat', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 8px rgba(0, 0, 0, 0.08)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};