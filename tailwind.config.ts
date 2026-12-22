import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        parchment: {
          50: "#fbf9f4",
          100: "#f4eee2",
          200: "#e9dac2",
          300: "#d9c09c",
          400: "#c7a275",
          500: "#b58754",
          800: "#5a3e23",
          900: "#322213",
          950: "#1a1109",
        },
        antique: {
          gold: "#d4af37",
          bronze: "#cd7f32",
          copper: "#b87333",
          stone: "#78716c",
        },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
      },
      backgroundImage: {
        "parchment-pattern": "radial-gradient(circle at 50% 0%, rgba(212, 175, 55, 0.08), transparent 70%)",
        "radial-fade": "radial-gradient(ellipse at top, rgba(217, 119, 6, 0.15), transparent 70%)",
      },
    },
  },
  plugins: [],
} satisfies Config;
