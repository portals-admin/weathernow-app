/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        'weather-gradient': 'linear-gradient(135deg, #1e3a5f 0%, #2d6a9f 50%, #5ba3d9 100%)',
      },
    },
  },
  plugins: [],
}
