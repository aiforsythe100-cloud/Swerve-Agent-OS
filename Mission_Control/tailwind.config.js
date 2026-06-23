/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'Inter', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        background: '#030305',
        surface: 'rgba(255, 255, 255, 0.02)',
        surfaceHover: 'rgba(255, 255, 255, 0.06)',
        border: 'rgba(255, 255, 255, 0.08)',
        borderGlow: 'rgba(139, 92, 246, 0.3)',
        primary: '#8B5CF6',
        primaryHover: '#A78BFA',
        cyan: '#06B6D4',
        emerald: '#10B981',
        amethyst: '#D946EF',
        textMain: '#F8FAFC',
        textMuted: '#94A3B8',
      },
      backdropBlur: {
        xs: '2px',
        glass: '16px',
        heavy: '32px',
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.4)',
        glow: '0 0 20px rgba(139, 92, 246, 0.4)',
        glowEmerald: '0 0 20px rgba(16, 185, 129, 0.4)',
        glowCyan: '0 0 20px rgba(6, 182, 212, 0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
