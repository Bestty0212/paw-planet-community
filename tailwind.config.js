/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'off-white': '#FAF9F6',
        'warm-gold': '#D4A574',
        'brown': '#8B7355',
        'light-cream': '#E8E4DD',
      },
    },
  },
  plugins: [],
}
