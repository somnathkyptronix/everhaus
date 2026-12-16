/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: '#182820',
        ivory: '#F5F3EE',
        oak: '#C1AD91',
        charcoal: '#242424',
        pure: '#FFFFFF',
      },
      fontFamily: {
        heading: ['Manrope', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
      letterSpacing: {
        architectural: '0.24em',
        widest: '0.18em',
      },
    },
  },
  plugins: [],
};
