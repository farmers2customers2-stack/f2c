/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Responsive font sizes with fluid scaling
        'xs-responsive': ['clamp(0.625rem, 0.5rem + 0.5vw, 0.75rem)', { lineHeight: '1rem' }],
        'sm-responsive': ['clamp(0.75rem, 0.625rem + 0.5vw, 0.875rem)', { lineHeight: '1.25rem' }],
        'base-responsive': ['clamp(0.875rem, 0.75rem + 0.5vw, 1rem)', { lineHeight: '1.5rem' }],
        'lg-responsive': ['clamp(1rem, 0.875rem + 0.5vw, 1.125rem)', { lineHeight: '1.75rem' }],
        'xl-responsive': ['clamp(1.125rem, 1rem + 0.5vw, 1.25rem)', { lineHeight: '1.75rem' }],
        '2xl-responsive': ['clamp(1.25rem, 1.125rem + 0.625vw, 1.5rem)', { lineHeight: '2rem' }],
        '3xl-responsive': ['clamp(1.5rem, 1.25rem + 1vw, 1.875rem)', { lineHeight: '2.25rem' }],
        '4xl-responsive': ['clamp(1.875rem, 1.5rem + 1.5vw, 2.25rem)', { lineHeight: '2.5rem' }],
        '5xl-responsive': ['clamp(2.25rem, 1.875rem + 2vw, 3rem)', { lineHeight: '1' }],
        '6xl-responsive': ['clamp(3rem, 2.25rem + 3vw, 3.75rem)', { lineHeight: '1' }],
        '7xl-responsive': ['clamp(3.75rem, 3rem + 3.5vw, 4.5rem)', { lineHeight: '1' }],
        '8xl-responsive': ['clamp(4.5rem, 3.75rem + 4vw, 6rem)', { lineHeight: '1' }],
        '9xl-responsive': ['clamp(6rem, 4.5rem + 6vw, 8rem)', { lineHeight: '1' }],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'bounce-in': 'bounceIn 0.6s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      }
    },
  },
  plugins: [],
}
