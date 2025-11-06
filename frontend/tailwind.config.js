/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0066CC',
        secondary: '#F8F9FA',
        accent: '#28A745',
        error: '#DC3545',
        text: '#212529',
        border: '#DEE2E6',
      },
    },
  },
  plugins: [],
}
