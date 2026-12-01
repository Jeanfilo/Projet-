/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        creme: '#F5F0E7',
        brun: { DEFAULT: '#40342B', soft: '#6b5d51' },
        olive: { DEFAULT: '#73765B', dark: '#5c5f47' },
        lait: '#FCFAF6',
        brique: '#9C3D2E', // rouge des broderies biélorusses, en touches discrètes
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      maxWidth: { page: '1240px' },
    },
  },
  plugins: [],
};
