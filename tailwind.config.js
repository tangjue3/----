/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#022c22'
        }
      },
      animation: {
        'scan': 'scan 3s linear infinite',
        'drone-path-3d': 'drone-path-3d 15s linear infinite',
        'fade-in-up': 'fadeInUp 0.4s ease-out forwards',
        'fade-in-right': 'fadeInRight 0.3s ease-out forwards'
      },
      keyframes: {
        scan: {
          '0%': { top: '0', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { top: '100%', opacity: '0' }
        },
        'drone-path-3d': {
          '0%': { transform: 'translateZ(50px) translate(0, 0)' },
          '25%': { transform: 'translateZ(50px) translate(180px, 0)' },
          '50%': { transform: 'translateZ(50px) translate(180px, 180px)' },
          '75%': { transform: 'translateZ(50px) translate(0, 180px)' },
          '100%': { transform: 'translateZ(50px) translate(0, 0)' }
        },
        fadeInUp: {
          'from': { opacity: '0', transform: 'translateY(10px)' },
          'to': { opacity: '1', transform: 'translateY(0)' }
        },
        fadeInRight: {
          'from': { opacity: '0', transform: 'translateX(-10px)' },
          'to': { opacity: '1', transform: 'translateX(0)' }
        }
      }
    },
  },
  plugins: [],
}
