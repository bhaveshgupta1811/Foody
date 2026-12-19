import React from "react";
import { IconButton } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { ThemeToggle } from "../components/ui";

/**
 * Mobile-only bar for the restaurant dashboard.
 *
 * Was a pink block with a stray `<li>` outside any list, hardcoded "Zosh Food"
 * branding, and five unused imports (PersonIcon, ShoppingCartIcon,
 * SearchIcon, pink, useState, logout, Auth, useSelector, useDispatch,
 * useNavigate, useLocation) left over from a copy of the customer navbar.
 */
const AdminNavbar = ({ handleOpenSideBar }) => (
  <header className="app-navbar lg:hidden">
    <div className="flex items-center gap-2">
      <IconButton
        onClick={handleOpenSideBar}
        aria-label="Open navigation menu"
        sx={{ ml: -1 }}
      >
        <MenuIcon />
      </IconButton>

      <span className="app-logo">
        <span className="app-logo__mark" aria-hidden="true">
          F
        </span>
        Foody
      </span>
    </div>

    <ThemeToggle />
  </header>
);

export default AdminNavbar;
