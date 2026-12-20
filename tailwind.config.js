import plugin from 'tailwindcss/plugin';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/index.html",
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: 'rgb(var(--theme-accent-rgb) / <alpha-value>)',
          light: '#ff9270',
        },
        black: '#000000',
        dark: '#121212',
        grey: '#888888',
      },
      fontFamily: {
        heading: ['var(--font-heading)'],
        sans: ['var(--font-body)'],
        mono: ['var(--font-mono)'],
        satoshi: ['Satoshi', 'var(--font-heading)', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        amatic: ['"Amatic SC"', 'cursive', 'sans-serif'],
        alex: ['"Alex Brush"', 'cursive', 'sans-serif'],
      },
    },
  },
  // `lite:` applies on machines without a usable graphics card, see src/app/shared/lite.ts
  plugins: [plugin(({ addVariant }) => addVariant('lite', ':root.lite &'))],
}
