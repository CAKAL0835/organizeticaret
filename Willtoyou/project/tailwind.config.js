/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gray: {
          50: '#faf8f5', 100: '#f4f0ea', 200: '#e8e2d9', 300: '#d6cec2', 400: '#a8a095',
          500: '#78716c', 600: '#57534e', 700: '#44403c', 800: '#292524', 900: '#1c1917',
        },
        ink: { 700: '#1e2a4a', 800: '#16213d', 900: '#0e1628' },
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#f97316', // Ana turuncu
          600: '#ea580c',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        secondary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#1e3a8a', // Daha koyu lacivert
          700: '#1e40af', // Eski 600 değeri
          800: '#1e3a8a',
          900: '#1e293b',
        },
        danger: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626', // Koyu kırmızı
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'scale-in': { '0%': { opacity: '0', transform: 'scale(.94) translateY(8px)' }, '100%': { opacity: '1', transform: 'scale(1) translateY(0)' } },
        'slide-left': { '0%': { opacity: '0', transform: 'translateX(40px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        'slide-right': { '0%': { opacity: '0', transform: 'translateX(-40px)' }, '100%': { opacity: '1', transform: 'translateX(0)' } },
        'sheet-up': { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        'float-slow': { '0%,100%': { transform: 'translateY(0) rotate(-2deg)' }, '50%': { transform: 'translateY(-14px) rotate(2deg)' } },
        'pulse-ring': { '0%': { transform: 'scale(.8)', opacity: '.6' }, '100%': { transform: 'scale(1.6)', opacity: '0' } },
        draw: { '0%': { strokeDashoffset: '100' }, '100%': { strokeDashoffset: '0' } },
        pan: { '0%': { transform: 'translateX(-20%)' }, '100%': { transform: 'translateX(-39%)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      animation: {
        'fade-up': 'fade-up .55s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .35s ease-out both',
        'scale-in': 'scale-in .35s cubic-bezier(.2,.8,.2,1) both',
        'slide-left': 'slide-left .5s cubic-bezier(.2,.8,.2,1) both',
        'slide-right': 'slide-right .5s cubic-bezier(.2,.8,.2,1) both',
        'sheet-up': 'sheet-up .35s cubic-bezier(.2,.8,.2,1) both',
        float: 'float 5s ease-in-out infinite',
        'float-slow': 'float-slow 7s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s ease-out infinite',
        draw: 'draw 1.4s ease-out .3s both',
        shimmer: 'shimmer 3s linear infinite',
        pan: 'pan 14s ease-in-out infinite alternate',
      },
    },
  },
  plugins: [],
};