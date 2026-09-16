/** @type {import("tailwindcss").Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        grimaldi: {
          dark: "#0a0a0c",
          card: "#121318",
          cardBorder: "#232632",
          red: "#d32f2f",
          crimson: "#b71c1c",
          gold: "#f59e0b",
          goldLight: "#fbbf24",
          blue: "#2563eb",
          cyan: "#06b6d4",
          accent: "#dc2626",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Cabinet Grotesk", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 25px -5px rgba(220, 38, 38, 0.35)",
        goldGlow: "0 0 25px -5px rgba(245, 158, 11, 0.35)",
        studioGlow: "0 0 35px -5px rgba(37, 99, 235, 0.35)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "on-air-pulse": "onAirPulse 2s ease-in-out infinite",
      },
      keyframes: {
        onAirPulse: {
          "0%, 100%": { opacity: "1", filter: "drop-shadow(0 0 10px rgba(239, 68, 68, 0.8))" },
          "50%": { opacity: "0.7", filter: "drop-shadow(0 0 3px rgba(239, 68, 68, 0.4))" },
        },
      },
    },
  },
  plugins: [],
};
