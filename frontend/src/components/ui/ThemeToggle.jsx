import React from "react";
import { IconButton, Tooltip } from "@mui/material";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import { useThemeMode } from "../../theme/ThemeModeContext";

/** Light/dark switch. Mounted in both the customer Navbar and AdminNavbar. */
const ThemeToggle = ({ size = "medium" }) => {
  const { mode, toggleMode } = useThemeMode();
  const nextMode = mode === "dark" ? "light" : "dark";
  const label = `Switch to ${nextMode} theme`;

  return (
    <Tooltip title={label}>
      <IconButton
        onClick={toggleMode}
        size={size}
        aria-label={label}
        sx={{
          color: "var(--text-secondary)",
          /* Icon transition tier: 150-250ms, with a small rotation. */
          "& svg": {
            transition:
              "transform var(--dur-base) var(--ease-out), opacity var(--dur-base) var(--ease-out)",
          },
          "&:hover svg": { transform: "rotate(18deg)", opacity: 1 },
        }}
      >
        {mode === "dark" ? (
          <LightModeOutlinedIcon fontSize="small" />
        ) : (
          <DarkModeOutlinedIcon fontSize="small" />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default ThemeToggle;
