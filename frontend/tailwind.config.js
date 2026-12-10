/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#090c0a",
          900: "#0d120f",
          800: "#121a15",
          700: "#1b261f",
          600: "#27352c",
        },
        bone: {
          DEFAULT: "#dce8df",
          dim: "#93a898",
          mute: "#6d8174",
        },
        phos: {
          DEFAULT: "#5cf58f",
          deep: "#1f7a44",
          wash: "#0f2a19",
        },
        amber: { DEFAULT: "#ffb547", wash: "#2a1e0a" },
        blood: { DEFAULT: "#ff5a52", wash: "#2c0f0d" },
        cyan: { DEFAULT: "#6fd6ff" },
      },
      fontFamily: {
        sans: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      keyframes: {
        blink: { "0%,49%": { opacity: 1 }, "50%,100%": { opacity: 0 } },
        sweep: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        blink: "blink 1s steps(1) infinite",
        sweep: "sweep 1.4s cubic-bezier(0.16,1,0.3,1) infinite",
      },
    },
  },
  plugins: [],
};
