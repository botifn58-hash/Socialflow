import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#15151f",
        panel: "#1b1b28",
        accent: "#7c3aed",
        violet: "#8b5cf6",
      },
      boxShadow: { glow: "0 12px 40px rgba(124,58,237,.18)" },
    },
  },
  plugins: [],
} satisfies Config;
