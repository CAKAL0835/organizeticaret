/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 50: '#f3f5f9', 100: '#e3e8f1', 200: '#c5cfe0', 300: '#98a8c5', 400: '#6a7ea4', 500: '#4a5f88', 600: '#384a6e', 700: '#1e2a4a', 800: '#16213d', 900: '#0e1628' },
        brand: { 400: '#4fb0bb', 500: '#3b9aa5', 600: '#2f7f9a', 700: '#256680' }
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] }
    }
  },
  plugins: []
};
