// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
      "./app/**/*.{js,ts,jsx,tsx,mdx}",
      "./components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
      extend: {
        colors: {
          stage: {
            bg: '#0F1724',
            surface: '#0B1220',
            muted: '#111826',
            accent: '#00C2A8',
            honey: '#FFD166',
            text: '#E6EEF3',
            mutedText: '#A6B3BD',
            border: 'rgba(255,255,255,0.06)'
          }
        },
        fontFamily: {
          sans: ['Inter', 'sans-serif'],
          display: ['Space Grotesk', 'sans-serif'],
        },
        transitionTimingFunction: {
          'premium-ease': 'cubic-bezier(.22,.9,.32,1)',
        }
      }
    },
    plugins: [],
  };