/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07070a',
          900: '#0a0a0c',
          800: '#101016',
          700: '#15151d',
          600: '#1c1c26',
          500: '#26262f',
          400: '#33333f',
          300: '#4a4a58',
        },
        accent: {
          DEFAULT: '#ff2e63',
          glow: '#ff5e8a',
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 30px 60px -20px rgba(0,0,0,.7), 0 8px 20px -8px rgba(0,0,0,.5)',
        glow: '0 0 40px -8px rgba(255,46,99,.5)',
      },
      animation: {
        'fade-in': 'fade-in .3s ease-out',
        'slide-up': 'slide-up .35s cubic-bezier(.2,.8,.25,1)',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'slide-up': {
          '0%': { transform: 'translateY(30px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
