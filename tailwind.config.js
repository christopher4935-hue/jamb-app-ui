const color = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: Object.fromEntries(
        ['bg', 'card', 'ink', 'muted', 'line', 'brand', 'on-brand', 'accent', 'good', 'bad'].map((n) => [n, color(n)]),
      ),
    },
  },
  plugins: [],
}
