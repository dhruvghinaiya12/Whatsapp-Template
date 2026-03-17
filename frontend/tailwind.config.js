/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors:{
        'theme-color':'#F5EAD5',
        'green-color':'#042B10',
        'theme-dark':'#03367f',
      },
      boxShadow:{
        'shadows':'0 0 3px rgba(0,0,0,0.4)'
      }
    },
  },
  plugins: [],
}

