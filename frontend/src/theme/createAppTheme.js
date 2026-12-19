import { createTheme } from "@mui/material";
import { getPalette } from "./palette";
import { DURATION, EASING } from "./motion";

const FONT_STACK = [
  "Inter",
  "-apple-system",
  "BlinkMacSystemFont",
  "Segoe UI",
  "Roboto",
  "Helvetica Neue",
  "sans-serif",
].join(",");

/**
 * Builds the MUI theme for a colour mode.
 *
 * Replaces the old 26-line `DarkTheme.js`, which had no typography block and
 * no component overrides. Two consequences of that absence are fixed here:
 *
 *  1. MUI defaulted to Roboto, which this app never loads — so every
 *     <Typography>, <Button>, <TableCell> and <Chip> rendered in Helvetica
 *     while body text rendered in Inter. Inter is now MUI's font too.
 *
 *  2. Every restyle had to be done from index.css by targeting .MuiCard-root
 *     et al with !important. Those overrides now live here, so the CSS layer
 *     can drop the !important entirely.
 */
export const createAppTheme = (mode) => {
  const c = getPalette(mode);
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: c.accent,
        light: c.accentHover,
        dark: isDark ? "#d96a0f" : "#c25f05",
        contrastText: c.accentContrast,
      },
      /* The old theme had secondary: #5A20CB, which appeared nowhere in the
         UI. Pointing it at the surface ladder makes `color="secondary"`
         render as a neutral rather than a stray purple. */
      secondary: {
        main: c.textSecondary,
        contrastText: c.canvas,
      },
      success: { main: c.success },
      error: { main: c.danger },
      warning: { main: c.warning },
      info: { main: c.info },
      background: {
        default: c.canvas,
        paper: c.raised,
      },
      text: {
        primary: c.textPrimary,
        secondary: c.textSecondary,
        disabled: c.textDisabled,
      },
      divider: c.borderSubtle,
    },

    shape: { borderRadius: 12 },

    /* Align MUI's own Modal/Drawer/Collapse timings with the motion contract
       so framework transitions and CSS transitions agree. Entering uses the
       modal duration; leaving is ~72% of it, per the skill's exit rule. */
    transitions: {
      duration: {
        shortest: DURATION.instant,
        shorter: DURATION.fast,
        short: DURATION.base,
        standard: DURATION.base,
        complex: DURATION.modal,
        enteringScreen: DURATION.modal,
        leavingScreen: DURATION.exit,
      },
      easing: {
        easeOut: EASING.out,
        easeIn: EASING.in,
        easeInOut: EASING.inOut,
        sharp: EASING.in,
      },
    },

    typography: {
      fontFamily: FONT_STACK,
      h1: { fontSize: "clamp(2.2rem, 6vw, 3rem)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 },
      h2: { fontSize: "clamp(1.6rem, 4vw, 2rem)", fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.2 },
      h3: { fontSize: "1.55rem", fontWeight: 800, letterSpacing: "-0.015em", lineHeight: 1.25 },
      h4: { fontSize: "1.3rem", fontWeight: 700, letterSpacing: "-0.01em" },
      h5: { fontSize: "1.1rem", fontWeight: 700 },
      h6: { fontSize: "1rem", fontWeight: 600 },
      subtitle1: { fontSize: "0.95rem", fontWeight: 600 },
      subtitle2: { fontSize: "0.85rem", fontWeight: 600 },
      body1: { fontSize: "0.95rem", lineHeight: 1.6 },
      body2: { fontSize: "0.875rem", lineHeight: 1.55 },
      caption: { fontSize: "0.78rem", lineHeight: 1.45 },
      /* Matches the uppercase eyebrow pattern already used across the app. */
      overline: {
        fontSize: "0.72rem",
        fontWeight: 800,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        lineHeight: 1.6,
      },
      button: { fontSize: "0.9rem", fontWeight: 600, textTransform: "none" },
    },

    components: {
      MuiCssBaseline: {
        styleOverrides: {
          /* CssBaseline is injected at runtime, after the static stylesheets,
             so it would otherwise overwrite the token-driven body colour. */
          body: {
            backgroundColor: "var(--surface-canvas)",
            color: "var(--text-primary)",
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },

      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: {
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-sm)",
            background: "var(--surface-card)",
            boxShadow: "var(--shadow-md)",
            overflow: "hidden",
          },
        },
      },

      MuiCardHeader: {
        styleOverrides: {
          root: { borderBottom: "1px solid var(--border-subtle)" },
          title: { fontSize: "1.05rem", fontWeight: 700 },
          subheader: { fontSize: "0.82rem", color: "var(--text-muted)" },
        },
      },

      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-sm)",
            paddingInline: 18,
            /* Press feedback: scale 0.98, no overshoot (Premium). */
            transition:
              "transform var(--dur-fast) var(--ease-out), background-color var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out), opacity var(--dur-fast) var(--ease-out)",
            "&:active": { transform: "scale(0.98)" },
          },
          containedPrimary: {
            "&:hover": { backgroundColor: "var(--accent-hover)" },
          },
          outlined: {
            borderColor: "var(--border-strong)",
            "&:hover": {
              borderColor: "var(--border-accent)",
              backgroundColor: "var(--accent-soft)",
            },
          },
          text: {
            "&:hover": { backgroundColor: "var(--surface-veil)" },
          },
        },
      },

      MuiLoadingButton: {
        styleOverrides: {
          root: {
            "&.MuiLoadingButton-loading": { color: "transparent" },
          },
        },
      },

      MuiIconButton: {
        styleOverrides: {
          root: {
            transition:
              "transform var(--dur-fast) var(--ease-out), background-color var(--dur-fast) var(--ease-out)",
            "&:hover": { backgroundColor: "var(--surface-veil)" },
            "&:active": { transform: "scale(0.94)" },
          },
        },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--surface-input)",
            transition: "border-color var(--dur-fast) var(--ease-out)",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--border-default)",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--border-strong)",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderWidth: 2,
              borderColor: "var(--accent)",
            },
            "&.Mui-error .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--danger)",
            },
          },
          input: {
            "&::placeholder": { color: "var(--text-disabled)", opacity: 1 },
          },
        },
      },

      MuiInputLabel: {
        styleOverrides: {
          root: { "&.Mui-focused": { color: "var(--accent-text)" } },
        },
      },

      MuiFormHelperText: {
        styleOverrides: {
          root: {
            marginLeft: 2,
            fontSize: "0.76rem",
            /* Inline validation: the message slides down as it fades in,
               rather than appearing instantly (skill: 200ms). */
            animation: "slideDown 200ms var(--ease-out) both",
            "&.Mui-error": { color: "var(--danger-text)", fontWeight: 600 },
          },
        },
      },

      MuiTableContainer: {
        styleOverrides: {
          /* Every admin table was previously free to overflow the viewport
             with no scroll affordance. */
          root: { overflowX: "auto", WebkitOverflowScrolling: "touch" },
        },
      },

      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottomColor: "var(--border-subtle)",
            fontSize: "0.86rem",
          },
          head: {
            color: "var(--text-muted)",
            fontSize: "0.75rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            backgroundColor: "var(--surface-veil)",
            whiteSpace: "nowrap",
          },
        },
      },

      MuiTableRow: {
        styleOverrides: {
          root: {
            transition:
              "background-color var(--dur-fast) var(--ease-out), transform var(--dur-fast) var(--ease-out)",
            "&:last-of-type td, &:last-of-type th": { border: 0 },
          },
          hover: {
            "@media (hover: hover)": {
              "&:hover": { backgroundColor: "var(--accent-soft)" },
            },
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: { borderRadius: "var(--radius-pill)", fontWeight: 600 },
          outlined: { borderColor: "var(--border-default)" },
        },
      },

      MuiBadge: {
        styleOverrides: {
          badge: { fontWeight: 700, fontSize: "0.7rem" },
        },
      },

      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundImage: "none",
            backgroundColor: "var(--surface-raised)",
            borderColor: "var(--border-subtle)",
          },
        },
      },

      MuiBackdrop: {
        styleOverrides: {
          root: { backgroundColor: "rgb(0 0 0 / 0.6)" },
        },
      },

      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-default)",
            backgroundImage: "none",
          },
        },
      },

      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border-default)",
            backgroundImage: "none",
            boxShadow: "var(--shadow-lg)",
          },
        },
      },

      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontSize: "0.9rem",
            "&:hover": { backgroundColor: "var(--accent-soft)" },
          },
        },
      },

      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-sm)",
            alignItems: "center",
            fontWeight: 500,
          },
        },
      },

      MuiTooltip: {
        defaultProps: { arrow: true, enterDelay: 400 },
        styleOverrides: {
          tooltip: {
            backgroundColor: "var(--surface-overlay)",
            border: "1px solid var(--border-default)",
            color: "var(--text-primary)",
            fontSize: "0.78rem",
            boxShadow: "var(--shadow-md)",
          },
          arrow: { color: "var(--surface-overlay)" },
        },
      },

      MuiAvatar: {
        styleOverrides: {
          root: { fontWeight: 700 },
        },
      },

      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: "var(--radius-pill)",
            backgroundColor: "var(--surface-veil)",
          },
        },
      },

      MuiSkeleton: {
        defaultProps: { animation: "wave" },
        styleOverrides: {
          root: { backgroundColor: "var(--surface-veil)" },
        },
      },
    },
  });
};

export default createAppTheme;
