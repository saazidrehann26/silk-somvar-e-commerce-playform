/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFAF3',
          100: '#FFF7EB',
          base: '#FFF2DF',
          200: '#F5E4CB',
          300: '#EAD1B2',
          400: '#DCBC95',
        },
        maroon: {
          50: '#FDF2F4',
          100: '#FBE8EB',
          600: '#8A1E34',
          700: '#6D1A2B',
          800: '#5B1421',
          900: '#430E18',
        },
        espresso: {
          700: '#452A1E',
          800: '#341F16',
          900: '#23140E',
        },
        gold: {
          400: '#D4AF37',
          500: '#C59B27',
          600: '#AA821A',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
