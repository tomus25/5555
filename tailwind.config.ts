import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          50: '#f7f7f8',
          100: '#ededf0',
          200: '#d1d1d6',
          300: '#a0a0a6',
          400: '#6b6b70',
          500: '#4a4a4f',
          600: '#37373b',
          700: '#2c2c30',
          800: '#222225',
          900: '#1a1a1d',
          950: '#121214'
        }
      }
    },
  },
  plugins: [],
}
export default config
