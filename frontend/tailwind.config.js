/** @type {import('tailwindcss').Config} */

/* Colour tokens come from src/theme/tokens.css.
 *
 * Two forms are used below, deliberately:
 *
 *   rgb(var(--x-rgb) / <alpha-value>)  — supports the opacity modifier, so
 *                                        `bg-surface-raised/60` works. Needs a
 *                                        space-separated triplet token.
 *   var(--x)                           — alpha already baked into the token.
 *                                        No opacity modifier, which is fine
 *                                        because these ARE the alpha steps.
 *
 * Every name here is mode-agnostic: `text-content-muted` resolves correctly
 * in light and dark with no `dark:` prefix anywhere. That is what made
 * migrating 464 existing className attributes tractable.
 */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  /* Tailwind 3.3 cannot take a custom darkMode selector (3.4+ feature), so
     ThemeModeContext stamps a real `dark` class next to data-theme. */
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          /* The only orange permitted on type — raw accent on a light
             canvas is ~2.6:1 and fails AA. */
          text: "var(--accent-text)",
          soft: "var(--accent-soft)",
          contrast: "var(--accent-contrast)",
        },
        surface: {
          canvas: "rgb(var(--surface-canvas-rgb) / <alpha-value>)",
          raised: "rgb(var(--surface-raised-rgb) / <alpha-value>)",
          overlay: "rgb(var(--surface-overlay-rgb) / <alpha-value>)",
          input: "rgb(var(--surface-input-rgb) / <alpha-value>)",
          inverse: "rgb(var(--surface-inverse-rgb) / <alpha-value>)",
          veil: "var(--surface-veil)",
          sunken: "var(--surface-sunken)",
        },
        content: {
          DEFAULT: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          disabled: "var(--text-disabled)",
          inverse: "var(--text-inverse)",
        },
        edge: {
          DEFAULT: "var(--border-default)",
          subtle: "var(--border-subtle)",
          strong: "var(--border-strong)",
          accent: "var(--border-accent)",
        },
        state: {
          success: "var(--success)",
          "success-text": "var(--success-text)",
          "success-soft": "var(--success-soft)",
          danger: "var(--danger)",
          "danger-text": "var(--danger-text)",
          "danger-soft": "var(--danger-soft)",
          warning: "var(--warning)",
          "warning-text": "var(--warning-text)",
          "warning-soft": "var(--warning-soft)",
          info: "var(--info)",
          "info-text": "var(--info-text)",
          "info-soft": "var(--info-soft)",
        },
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        pill: "var(--radius-pill)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        accent: "var(--shadow-accent)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "sans-serif",
        ],
      },
      transitionTimingFunction: {
        out: "var(--ease-out)",
        in: "var(--ease-in)",
        "in-out": "var(--ease-in-out)",
        back: "var(--ease-back)",
        spring: "var(--ease-spring)",
      },
      transitionDuration: {
        instant: "var(--dur-instant)",
        fast: "var(--dur-fast)",
        base: "var(--dur-base)",
        modal: "var(--dur-modal)",
        exit: "var(--dur-exit)",
        slow: "var(--dur-slow)",
      },
    },
  },
  plugins: [],
};
