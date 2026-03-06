import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#2E7D32",
          accent: "#FF8F00",
          danger: "#C62828",
          neutralDark: "#111827",
          neutralMid: "#6B7280",
          neutralLight: "#F3F4F6"
        }
      }
    }
  },
  plugins: []
};

export default config;
