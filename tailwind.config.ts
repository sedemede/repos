import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        bg: {
          base: "#0b0d10",
          panel: "#13171c",
          elevated: "#1a1f26",
        },
        border: {
          subtle: "#242a32",
          strong: "#2f3742",
        },
        text: {
          primary: "#e7ecf2",
          secondary: "#9aa6b2",
          muted: "#6b7682",
        },
        pnl: {
          up: "#22c55e",
          upBg: "rgba(34, 197, 94, 0.12)",
          down: "#ef4444",
          downBg: "rgba(239, 68, 68, 0.12)",
        },
        accent: {
          DEFAULT: "#10b981",
          muted: "#0e8f6e",
        },
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
