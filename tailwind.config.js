/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'space-deep': '#0a1628',
        'space-dark': '#0f1e3d',
        'space-mid': '#1a2d52',
        'tech-blue': '#1e88ff',
        'tech-cyan': '#00d9ff',
        'tech-green': '#2ed573',
        'warn-orange': '#ffa502',
        'alert-red': '#ff4757',
        'glass': 'rgba(255,255,255,0.06)',
        'glass-border': 'rgba(255,255,255,0.12)',
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(30, 136, 255, 0.4)',
        'glow-cyan': '0 0 20px rgba(0, 217, 255, 0.5)',
        'glow-red': '0 0 20px rgba(255, 71, 87, 0.5)',
        'glow-green': '0 0 20px rgba(46, 213, 115, 0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2s linear infinite',
        'float': 'float 3s ease-in-out infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};
