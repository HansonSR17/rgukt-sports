/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb', // Your brand color
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Custom font
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require("tailwindcss-animate"), // Better form element styles
    // Other plugins as needed
  ],
  extend: {
  animation: {
    fadeScale: "fadeScale 0.4s ease-out",
    fireMove: "fireMove 5s ease-in-out infinite alternate",
    fireMoveRev: "fireMoveRev 6s ease-in-out infinite alternate",
  },
  keyframes: {
    fadeScale: {
      "0%": { opacity: "0", transform: "scale(0.95)" },
      "100%": { opacity: "1", transform: "scale(1)" },
    },
    fireMove: {
      "0%": { transform: "translate(-30px, 0px)" },
      "100%": { transform: "translate(30px, -30px)" },
    },
    fireMoveRev: {
      "0%": { transform: "translate(20px, 10px)" },
      "100%": { transform: "translate(-20px, -20px)" },
    },
  },
},
};