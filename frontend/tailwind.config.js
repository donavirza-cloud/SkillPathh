/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4ff',
          100: '#e0e9fe',
          600: '#1e3a8a',
          700: '#172e6e',
          800: '#112254',
          900: '#0b1739',
          950: '#070f26',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(15, 23, 42, 0.08)',
        card: '0 2px 14px -2px rgba(15, 23, 42, 0.06)',
      },
    },
  },
  plugins: [],
};
