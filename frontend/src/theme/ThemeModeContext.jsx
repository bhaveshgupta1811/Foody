import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import createAppTheme from "./createAppTheme";

export const STORAGE_KEY = "foody-theme";

const ThemeModeContext = createContext({
  mode: "dark",
  toggleMode: () => {},
  setMode: () => {},
});

/** Read the mode the pre-paint script in index.html already resolved. */
const readInitialMode = () => {
  if (typeof document === "undefined") return "dark";
  const stamped = document.documentElement.getAttribute("data-theme");
  if (stamped === "light" || stamped === "dark") return stamped;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* localStorage can throw in private mode / blocked-cookie contexts. */
  }
  return "dark";
};

/**
 * Owns the colour mode and provides the MUI theme.
 *
 * The <html data-theme> attribute is the single switch that drives
 * tokens.css. A `dark` class is stamped alongside it because this project is
 * on Tailwind 3.3, where `darkMode` cannot take a custom selector (that
 * landed in 3.4) — so `darkMode: "class"` needs a real class to key off.
 *
 * First paint is handled by the inline script in public/index.html, which
 * stamps both before any CSS loads. This provider only takes over afterwards,
 * so there is no flash of the wrong theme.
 */
export const AppThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(readInitialMode);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", mode);
    root.classList.toggle("dark", mode === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* Persistence is a nicety; the app works fine without it. */
    }
  }, [mode]);

  /* Follow the OS only while the user has not made an explicit choice. */
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    let stored = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (stored) return undefined;

    const query = window.matchMedia("(prefers-color-scheme: light)");
    const onChange = (event) => setMode(event.matches ? "light" : "dark");
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const toggleMode = useCallback(
    () => setMode((prev) => (prev === "dark" ? "light" : "dark")),
    []
  );

  const theme = useMemo(() => createAppTheme(mode), [mode]);
  const value = useMemo(
    () => ({ mode, toggleMode, setMode }),
    [mode, toggleMode]
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
};

export const useThemeMode = () => useContext(ThemeModeContext);

export default AppThemeProvider;
