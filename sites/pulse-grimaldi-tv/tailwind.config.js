/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#090a0f',
        deck: {
          bg: '#0c0e14',
          column: '#11141d',
          header: '#161a26',
          card: '#1a1f2e',
          hover: '#22283a',
          border: '#242b3e',
          active: '#2d354d',
        },
        pulse: {
          red: '#ff2d55',
          neon: '#00f2fe',
          cyan: '#4facfe',
          emerald: '#10b981',
          gold: '#f59e0b',
          purple: '#8b5cf6',
          twitter: '#1da1f2',
          facebook: '#1877f2',
          bluesky: '#0560ff',
          threads: '#ffffff',
        }
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(79, 172, 254, 0.25)',
        'glow-red': '0 0 20px rgba(255, 45, 85, 0.3)',
        'glow-emerald': '0 0 20px rgba(16, 185, 129, 0.25)',
        'deck-column': '0 4px 20px -2px rgba(0, 0, 0, 0.5)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
};
