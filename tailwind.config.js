/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./lib/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#ecfdf3",
          100: "#d1fae0",
          500: "#15803d",
          600: "#0f6b32",
          700: "#0b5528",
          900: "#063d1d"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15, 35, 52, 0.08)"
      }
    }
  },
  plugins: [],
};
