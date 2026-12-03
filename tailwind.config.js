/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefcf9',
          100: '#d5f7ef',
          200: '#aeefe0',
          300: '#76e2cc',
          400: '#42c8b7',
          500: '#42c8b7',
          600: '#2aa898',
          700: '#21877b',
          800: '#1d6b62',
          900: '#1a5851',
        },
        ink: {
          900: '#111827',
          700: '#374151',
          500: '#6b7280',
        },
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(17, 24, 39, 0.06), 0 2px 6px -1px rgba(17, 24, 39, 0.04)',
        glow: '0 8px 30px rgba(66, 200, 183, 0.25)',
      },
    },
  },
  plugins: [],
};
