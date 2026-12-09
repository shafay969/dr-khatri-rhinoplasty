/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F7FAFF',
        charcoal: '#13375C',
        clay: {
          DEFAULT: '#37658F',
          light: '#C9DFF3',
          dark: '#24527D',
        },
        sage: {
          DEFAULT: '#305477',
          light: '#6C8C82',
          dark: '#163657',
        },
        muted: '#4C627B',
        surface: '#FFFFFF',
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'Arial', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
      },
      backgroundImage: {
        'clay-gradient': 'linear-gradient(135deg, #37658F 0%, #C9DFF3 50%, #37658F 100%)',
        'sage-gradient': 'linear-gradient(135deg, #305477 0%, #6C8C82 50%, #305477 100%)',
        'dark-gradient': 'linear-gradient(135deg, #13375C 0%, #101512 100%)',
      },
      boxShadow: {
        'clay': '0 4px 24px rgba(176, 106, 118, 0.25)',
        'sage': '0 4px 24px rgba(51, 84, 76, 0.25)',
        'card': '0 2px 40px rgba(22, 40, 61, 0.08)',
        'card-hover': '0 8px 60px rgba(22, 40, 61, 0.15)',
      },
    },
  },
  plugins: [],
}
