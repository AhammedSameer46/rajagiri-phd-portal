/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      opacity: {
        92: '0.92',
      },
      spacing: {
        sidebar: '224px',
      },
      colors: {
        // Text on light backgrounds. Text on dark backgrounds stays white.
        ink: {
          DEFAULT: '#111827',
          muted: '#374151',
          placeholder: '#4B5563',
        },
        teal: {
          950: '#072E2F',
          900: '#09393A',
          850: '#0B4647',
          800: '#0D5052',
          700: '#166364',
          600: '#237A7B',
        },
        mint: {
          50: '#F5FAF8',
          100: '#ECF6F3',
          200: '#DCECE7',
          300: '#C5DDD6',
        },
        gold: {
          300: '#F1D48A',
          400: '#E5BF66',
          500: '#C99B3B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(7, 46, 47, 0.06)',
      },
    },
  },
  plugins: [],
}
