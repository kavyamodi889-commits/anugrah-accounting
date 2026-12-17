import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F6F2EA',
        cream: '#EEE8DE',
        beige: '#EEE8DE',
        burgundy: {
          DEFAULT: '#542B38',
          dark: '#3E1F29',
          light: '#6D3B4B',
        },
        charcoal: '#25272A',
        muted: '#5F6268',
        sage: '#89947D',
        bluegrey: '#B8C8D2',
        taupe: '#C7BCAF',
        champagne: '#C6AA83',
        rose: '#D8BFC0',
        gold: {
          DEFAULT: '#C6AA83',
          dark: '#542B38',
          light: '#D8BFC0',
        },
        hairline: '#DED6C9',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        editorial: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
