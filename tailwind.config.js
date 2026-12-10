/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        peach: {
          50: '#FFF5F0',
          100: '#FFE8DD',
          200: '#F8D5C3',
          300: '#F8C7B5',
          400: '#F4A98B',
          500: '#E88E75',
          600: '#D97860',
          700: '#B4614C',
        },
        ink: {
          DEFAULT: '#493832',
          soft: '#927C73',
        },
        cream: '#FFF5F0',
        blush: '#FFE8DD',
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(73, 56, 50, 0.08)',
        card: '0 4px 18px rgba(232, 142, 117, 0.12)',
        lift: '0 12px 40px rgba(232, 142, 117, 0.22)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
}
