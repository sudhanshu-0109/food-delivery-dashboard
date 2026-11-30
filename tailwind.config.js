/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7F9',
        surface: '#FFFFFF',
        borderLight: '#ECEEF2',
        charcoal: '#1A1D1F',
        mutedSlate: '#6F767E',
        coral: {
          light: '#FF8A65',
          DEFAULT: '#F46A52',
          dark: '#EE5D52',
        },
        peach: {
          50: '#FFF9F8',
          100: '#FFF1EE',
          200: '#FBD4CC',
          300: '#F7A797',
        },
        coolGray: {
          50: '#F9FAFB',
          100: '#F1F3F5',
          200: '#E6E8EC',
          300: '#D5D8DF',
        },
        emeraldGreen: '#16A34A',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.03)',
        'soft-lg': '0 10px 30px rgba(0, 0, 0, 0.05)',
        'coral-glow': '0 6px 20px rgba(244, 106, 82, 0.25)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
