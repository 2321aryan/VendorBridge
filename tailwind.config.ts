import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Override slate colors to flip the entire UI to a premium light theme instantly
        slate: {
          950: "#f8fafc", // Main canvas background (soft off-white)
          900: "#ffffff", // Cards, headers, sidebar (pure white)
          850: "#f1f5f9",
          800: "#e2e8f0", // Subtle divider lines and borders
          700: "#cbd5e1",
          600: "#94a3b8",
          500: "#64748b", // Subdued secondary text
          400: "#475569", // Gray body text
          300: "#334155",
          200: "#1e293b",
          100: "#0f172a", // Primary titles and active headings (deep slate)
          50: "#020617",
        },
        // Boost indigo/violet tones to remain highly visible on light backgrounds
        indigo: {
          50: "#eff6ff",
          100: "#dbeafe",
          400: "#4f46e5", // Map text-indigo-400 to darker indigo for clear contrast
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
        }
      },
      boxShadow: {
        premium: "0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 8px -1px rgba(15, 23, 42, 0.03)"
      }
    },
  },
  plugins: [],
};
export default config;
