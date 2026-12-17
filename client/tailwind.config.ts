import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8F6F1',
        beige: '#F0ECE5',
        champagne: '#E9E1D5',
        gold: {
          DEFAULT: '#C6A66B',
          dark: '#A8894F',
          light: '#DBC396',
        },
        charcoal: '#29252D',
        muted: '#77717A',
        sage: '#879783',
        lavender: '#B9A6D8',
        hairline: '#E8E3DA',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        editorial: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
