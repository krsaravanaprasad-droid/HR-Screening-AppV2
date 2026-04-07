/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        neonBlue: '#00E5FF',
        neonGreen: '#39FF88',
        neonRed: '#FF4D6D',
        panel: '#111315'
      }
    }
  },
  plugins: []
};
