/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
        body:    ["'DM Sans'", "sans-serif"],
      },
      colors: {
        brand: {
          bg:      "#07090F",
          surface: "#0D1117",
          card:    "#111827",
          border:  "#1F2937",
          blue:    "#3B82F6",
          cyan:    "#06B6D4",
          green:   "#10B981",
          amber:   "#F59E0B",
          red:     "#EF4444",
          muted:   "#4B5563",
          text:    "#F1F5F9",
          sub:     "#94A3B8",
        },
      },
      keyframes: {
        fadeUp:  { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        pulse2:  { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
        shimmer: { from: { backgroundPosition: "-200% 0" }, to: { backgroundPosition: "200% 0" } },
      },
      animation: {
        fadeUp:  "fadeUp 0.35s ease forwards",
        fadeIn:  "fadeIn 0.25s ease forwards",
        pulse2:  "pulse2 2s ease-in-out infinite",
        shimmer: "shimmer 1.5s linear infinite",
      },
      boxShadow: {
        glow:   "0 0 20px rgba(59,130,246,0.2)",
        card:   "0 4px 32px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};
