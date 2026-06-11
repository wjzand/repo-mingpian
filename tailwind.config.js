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
        navy: {
          50: '#E8EDF5',
          100: '#D1DBEB',
          200: '#A3B7D7',
          300: '#7593C3',
          400: '#476FAF',
          500: '#1A2B4A',
          600: '#15223C',
          700: '#10192E',
          800: '#0B1021',
          900: '#060714',
        },
        champagne: {
          50: '#FDF8EF',
          100: '#FAEED5',
          200: '#F5DDAB',
          300: '#EFCC81',
          400: '#D4B476',
          500: '#C9A96E',
          600: '#B8924F',
          700: '#9A7A3F',
          800: '#7C6232',
          900: '#5E4A25',
        },
        success: '#27AE60',
        danger: '#E74C3C',
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', '"Noto Serif SC"', 'serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(26, 43, 74, 0.08)',
        'card-hover': '0 4px 20px rgba(26, 43, 74, 0.15)',
        gold: '0 0 20px rgba(201, 169, 110, 0.3)',
      },
      animation: {
        'radar-spin': 'radarSpin 3s linear infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'fly-in-left': 'flyInLeft 0.6s ease-out forwards',
        'fly-in-right': 'flyInRight 0.6s ease-out forwards',
        'collision': 'collision 0.4s ease-out 0.5s forwards',
      },
      keyframes: {
        radarSpin: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 169, 110, 0.4)' },
          '50%': { boxShadow: '0 0 0 12px rgba(201, 169, 110, 0)' },
        },
        flyInLeft: {
          '0%': { transform: 'translateX(-120%) rotate(-10deg)', opacity: '0' },
          '100%': { transform: 'translateX(0) rotate(0deg)', opacity: '1' },
        },
        flyInRight: {
          '0%': { transform: 'translateX(120%) rotate(10deg)', opacity: '0' },
          '100%': { transform: 'translateX(0) rotate(0deg)', opacity: '1' },
        },
        collision: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.15)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
