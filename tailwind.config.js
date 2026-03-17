/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sidebar: '#1a1d21',
        main: '#222529',
        input: '#2c2f33',
        accent: '#5865f2',
        'accent-hover': '#4752c4',
        online: '#23a559',
        away: '#f0b232',
        offline: '#80848e',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
