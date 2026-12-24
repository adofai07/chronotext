/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    borderRadius: { none: "0px", DEFAULT: "0px" },
    extend: {
      colors: {
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        rule: "var(--rule)",
        accent: "var(--accent)",
        caution: "var(--caution)",
      },
      fontFamily: {
        sans: ['"Allo"', '"Noto Sans KR Variable"', '"Chrono Hanja"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"Fira Code"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      letterSpacing: { micro: "0.1em" },
      transitionTimingFunction: { swiss: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};
