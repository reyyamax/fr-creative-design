/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#34202e",
        muted: "#8d7382",
        brand: "#e91e63",
        brand2: "#ff5c8a",
        blush: "#fff0f3",
        blush2: "#ffe3ec",
        cream: "#fffaf0",
        gold: "#c9a227",
        gold2: "#ecd27a",
        wa: "#25d366",
      },
      fontFamily: {
        serif: ["Georgia", "Times New Roman", "serif"],
      },
      animation: {
        float: "float 3.5s ease-in-out infinite",
        float2: "float 4.5s ease-in-out infinite",
        "fade-up": "fadeUp .8s cubic-bezier(.2,.8,.2,1) forwards",
        "spin-slow": "spin 16s linear infinite",
        "pulse-ring": "pulseRing 2.2s ease-out infinite",
        marquee: "marquee 24s linear infinite",
        "marquee-rev": "marqueeRev 28s linear infinite",
        wobble: "wobble 2.5s ease-in-out infinite",
        pop: "pop .45s cubic-bezier(.2,1.3,.4,1) forwards",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        spin: { to: { transform: "rotate(360deg)" } },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(37,211,102,.5)" },
          "70%": { boxShadow: "0 0 0 18px rgba(37,211,102,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(37,211,102,0)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        marqueeRev: {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
        wobble: {
          "0%,100%": { transform: "rotate(-4deg)" },
          "50%": { transform: "rotate(4deg)" },
        },
        pop: {
          "0%": { transform: "scale(.85) translateY(14px)", opacity: "0" },
          "100%": { transform: "scale(1) translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
