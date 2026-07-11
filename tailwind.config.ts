import type { Config } from "tailwindcss";

/**
 * Brand palette — warm, muted, luxurious.
 * charcoal / brown for depth, cream / beige for air, gold / bronze as accents.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: "#211C18",
        brown: { DEFAULT: "#382E25", light: "#4A3D31" },
        beige: "#E9DFCE",
        cream: "#FAF6EE",
        gold: { DEFAULT: "#C2A15E", soft: "#D8BE8A" },
        bronze: "#9C7B4F",
        ink: "#2B241D",
        muted: "#7A6E5F",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 6px 30px -12px rgba(33, 28, 24, 0.18)",
        card: "0 2px 16px -6px rgba(33, 28, 24, 0.12)",
      },
      borderRadius: { xl2: "1.25rem" },
      maxWidth: { content: "72rem" },
    },
  },
  plugins: [],
};

export default config;
