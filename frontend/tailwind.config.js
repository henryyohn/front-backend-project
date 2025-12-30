/** @type {import('tailwindcss').Config} */
import forms from '@tailwindcss/forms'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#9719f0',
        'background-light': '#f7f6f8',
        'background-dark': '#1b1022',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Noto Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '1rem',
        lg: '1.5rem',
        xl: '2rem',
        full: '9999px',
      },
    },
  },
  plugins: [forms],
}


