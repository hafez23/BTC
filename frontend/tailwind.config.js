/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fffbf0',
          100: '#fef3d1',
          200: '#fde5a2',
          300: '#fbd26b',
          400: '#f9b933',
          500: '#f19d14',
          600: '#d57b0c',
          700: '#b15a0e',
          800: '#904712',
          900: '#773b13',
        }
      }
    },
  },
  plugins: [],
}
