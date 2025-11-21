/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          cream: '#F8F8F5',
          olive: '#657220',
          dark: '#222222',
          lime: '#D9F400',
        },
        difficulty: {
          easy: '#00C853',
          medium: '#FFB300',
          hard: '#FF6D00',
          expert: '#D32F2F',
          surprise: '#9C27B0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Young Serif', 'Georgia', 'serif'],
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 1s ease-in-out 2',
      },
    },
  },
  plugins: [],
}
