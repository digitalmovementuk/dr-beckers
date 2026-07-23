/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      colors: {
        lime: '#EAFF00',
        dental: '#144571',
        ink: '#0A0A0A',
        fog: '#F4F3F1',
      },
      boxShadow: {
        lift: '0 24px 70px rgba(10, 10, 10, 0.12)',
        panel: '0 12px 36px rgba(10, 10, 10, 0.08)',
      },
    },
  },
  plugins: [],
}
