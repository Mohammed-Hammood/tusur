/** @type {import('tailwindcss').Config} */

module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      typography: {
        DEFAULT: {
          css: {
            fontSize: "var(--article-font-size)",
            h1: { fontSize: "calc(var(--article-font-size) + 5px)" },
            h2: { fontSize: "calc(var(--article-font-size) + 4px)" },
            h3: { fontSize: "calc(var(--article-font-size) + 3px)" },
            "@media (max-width: 900px)": {
              fontSize: "calc(var(--article-font-size) - 2px)",
              h1: { fontSize: "calc(var(--article-font-size) + 2px)" },
              h2: { fontSize: "calc(var(--article-font-size) + 1px)" },
              h3: { fontSize: "var(--article-font-size)" },
            },
          },
        },
      },
      colors: {
        border: "hsl(var(--border) / <alpha-value>)",
        silver: "#c0c0c0",
        input: "hsl(var(--input) / <alpha-value>)",
        ring: "hsl(var(--ring) / <alpha-value>)",
        background: "hsl(var(--background) / <alpha-value>)",
        foreground: "hsl(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "hsl(var(--primary) / <alpha-value>)",
          foreground: "hsl(var(--primary-foreground) / <alpha-value>)",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary) / <alpha-value>)",
          foreground: "hsl(var(--secondary-foreground) / <alpha-value>)",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted) / <alpha-value>)",
          foreground: "hsl(var(--muted-foreground) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "hsl(var(--accent) / <alpha-value>)",
          foreground: "hsl(var(--accent-foreground) / <alpha-value>)",
        },
        popover: {
          DEFAULT: "hsl(var(--popover) / <alpha-value>)",
          foreground: "hsl(var(--popover-foreground) / <alpha-value>)",
        },
        card: {
          // `--cards-bg` is written by ThemeVariables from the visitor's "Cards" colors (settings.cards);
          // the theme's own --card is only the fallback.
          DEFAULT: "var(--cards-bg, hsl(var(--card) / <alpha-value>))",
          // `--cards-color` is the visitor's "Cards" font color (settings.cards.color); the theme value is the fallback.
          foreground: "var(--cards-color, hsl(var(--card-foreground) / <alpha-value>))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        // header buttons: moving rainbow background on hover
        "header-buttons": {
          "0%, 50%, 100%": { background: "linear-gradient(to right, red, black, teal)" },
          "10%, 60%": { background: "linear-gradient(to right, black, teal, blue)" },
          "20%, 70%": { background: "linear-gradient(to right, teal, blue, gold)" },
          "30%, 80%": { background: "linear-gradient(to right, blue, gold, red)" },
          "40%, 90%": { background: "linear-gradient(to right, gold, red, black)" },
        },
        // mobile header: slides open
        // mobile menu of the header: slides in from the start side (left in LTR, right in RTL) and fades in
        "header-menu-in": {
          from: { opacity: "0", transform: "translateX(var(--header-menu-from, -100%))" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        // sidebar: sweeps across the screen when the visitor switches its side
        "sidebar-to-right": {
          from: { left: "1px", right: "auto" },
          to: { left: "100%", right: "2px" },
        },
        "sidebar-to-left": {
          from: { left: "auto", right: "1px" },
          to: { left: "1px", right: "100%" },
        },
        // ModalShell: the panel grows from small while it fades in, and shrinks while it fades out.
        // "backwards" holds the first frame before the start, "forwards" holds the last frame until the modal unmounts.
        "modal-in": {
          from: { opacity: "0", transform: "scale(0.5) translateY(24px)" },
          to: { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        "modal-out": {
          from: { opacity: "1", transform: "scale(1) translateY(0)" },
          to: { opacity: "0", transform: "scale(0.5) translateY(24px)" },
        },
        "modal-fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "modal-fade-out": { from: { opacity: "1" }, to: { opacity: "0" } },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "header-buttons": "header-buttons 3s linear infinite",
        "header-menu-in": "header-menu-in 450ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "sidebar-to-right": "sidebar-to-right 900ms linear 1",
        "sidebar-to-left": "sidebar-to-left 1300ms linear 1",
        // Durations are set inline by ModalShell (modal-shell-styles.ts), so they live in one place.
        "modal-in": "modal-in 600ms cubic-bezier(0.34, 1.3, 0.64, 1) backwards",
        "modal-out": "modal-out 500ms cubic-bezier(0.4, 0, 1, 1) forwards",
        "modal-fade-in": "modal-fade-in 200ms ease-out backwards",
        "modal-fade-out": "modal-fade-out 150ms ease-in forwards",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
  ],
};