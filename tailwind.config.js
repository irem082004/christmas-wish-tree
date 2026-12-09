/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        snow: '#FAFAFA',
        crimson: {
          DEFAULT: '#B91C1C',
          dark: '#991B1B',
          light: '#DC2626',
        },
        pine: {
          DEFAULT: '#064E3B',
          dark: '#022C22',
          light: '#047857',
        },
        fairy: '#FDE047',
      },
      fontFamily: {
        calligraphy: ['"Great Vibes"', 'cursive'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        cursive: ['"Dancing Script"', 'cursive'],
        modern: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 12px 40px -10px rgba(6, 78, 59, 0.25), 0 0 0 1px rgba(185, 28, 28, 0.2)',
        parchment: '0 24px 60px rgba(20, 12, 5, 0.55), inset 0 0 60px rgba(120, 72, 24, 0.22)',
      },
    },
  },
  plugins: [],
};
