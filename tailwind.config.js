/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#07080C',
        surface: {
          DEFAULT: '#0E1017',
          elevated: '#151824',
          subtle: '#1C2030',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-hover': 'rgba(255, 255, 255, 0.16)',
        },
        lime: {
          DEFAULT: '#C8FF00',
          glow: 'rgba(200, 255, 0, 0.18)',
          hover: '#D4FF33',
          dark: '#9EC900',
        },
        orange: {
          accent: '#FF5A1F',
          glow: 'rgba(255, 90, 31, 0.18)',
        },
        violet: {
          accent: '#8B5CF6',
          glow: 'rgba(139, 92, 246, 0.18)',
        },
        emerald: {
          accent: '#10B981',
          glow: 'rgba(16, 185, 129, 0.18)',
        },
        rose: {
          accent: '#F43F5E',
          glow: 'rgba(244, 63, 94, 0.18)',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Syne', '"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glass-sm': '0 4px 20px -2px rgba(0, 0, 0, 0.4)',
        'glass-md': '0 8px 32px -4px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.06)',
        'glass-lg': '0 12px 48px -6px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.08)',
        'lime-glow': '0 0 24px -2px rgba(200, 255, 0, 0.35)',
        'lime-glow-lg': '0 0 40px -4px rgba(200, 255, 0, 0.45)',
      },
      animation: {
        'blob-spin': 'blobSpin 24s linear infinite',
        'pulse-subtle': 'pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'number-glow': 'numberGlow 1.2s ease-out forwards',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
      },
      keyframes: {
        blobSpin: {
          '0%': { transform: 'rotate(0deg) scale(1)' },
          '50%': { transform: 'rotate(180deg) scale(1.1)' },
          '100%': { transform: 'rotate(360deg) scale(1)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        },
        numberGlow: {
          '0%': { textShadow: '0 0 20px rgba(200, 255, 0, 0.9)' },
          '100%': { textShadow: '0 0 0px rgba(200, 255, 0, 0)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
