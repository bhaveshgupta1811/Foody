/**
 * Literal colour values for MUI's palette.
 *
 * WHY THIS FILE DUPLICATES tokens.css
 * -----------------------------------
 * MUI cannot accept a CSS custom property in a palette slot. `createTheme`
 * runs every palette colour through `augmentColor` -> `getContrastText` ->
 * `decomposeColor`, which throws on anything that is not a literal
 * rgb/rgba/hsl/hsla/color string. So `primary: { main: "var(--accent)" }`
 * is a hard runtime error, not a silent miss.
 *
 * Only the ~14 values MUI genuinely needs are mirrored here. Everything else
 * (borders, elevation, geometry, motion, the full alpha ladder) lives in
 * tokens.css alone. Each entry is annotated with the token it mirrors — if
 * you change one, change both.
 */

/** Shared across both modes. --accent-rgb */
export const ACCENT = "#fc8019";

const SHARED = {
  accent: ACCENT,
  success: "#22c55e", // --success
  danger: "#ef4444", // --danger
  warning: "#f59e0b", // --warning
  info: "#3b82f6", // --info
};

export const PALETTES = {
  dark: {
    ...SHARED,
    accentHover: "#ff9138", // --accent-hover
    accentContrast: "#15100a", // --accent-contrast
    canvas: "#0b0b0d", // --surface-canvas-rgb
    raised: "#141518", // --surface-raised-rgb
    overlay: "#1c1e23", // --surface-overlay-rgb
    textPrimary: "#f5f6f8", // --text-primary-rgb
    textSecondary: "rgba(255, 255, 255, 0.72)", // --text-secondary
    textMuted: "rgba(255, 255, 255, 0.52)", // --text-muted
    textDisabled: "rgba(255, 255, 255, 0.3)", // --text-disabled
    borderSubtle: "rgba(255, 255, 255, 0.08)", // --border-subtle
    borderDefault: "rgba(255, 255, 255, 0.14)", // --border-default
    veil: "rgba(255, 255, 255, 0.05)", // --surface-veil
  },
  light: {
    ...SHARED,
    accentHover: "#e86f06",
    accentContrast: "#ffffff",
    canvas: "#f7f7f8",
    raised: "#ffffff",
    overlay: "#ffffff",
    textPrimary: "#101218",
    textSecondary: "rgba(16, 18, 24, 0.74)",
    textMuted: "rgba(16, 18, 24, 0.62)",
    textDisabled: "rgba(16, 18, 24, 0.34)",
    borderSubtle: "rgba(16, 18, 24, 0.11)",
    borderDefault: "rgba(16, 18, 24, 0.19)",
    veil: "rgba(16, 18, 24, 0.04)",
  },
};

export const getPalette = (mode) => PALETTES[mode] || PALETTES.dark;
