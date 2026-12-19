import React, { useState } from "react";
import { Drawer, IconButton } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import CloseIcon from "@mui/icons-material/Close";
import DashboardIcon from "@mui/icons-material/Dashboard";
import StorefrontIcon from "@mui/icons-material/Storefront";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import LogoutIcon from "@mui/icons-material/Logout";

import { logout } from "../State/Authentication/Action";
import { ConfirmDialog, NavItem } from "../components/ui";

const MENU = [
  { title: "Dashboard", icon: <DashboardIcon fontSize="small" />, path: "/", exact: true },
  { title: "Restaurants", icon: <StorefrontIcon fontSize="small" />, path: "/restaurants" },
  { title: "Customers", icon: <PeopleAltIcon fontSize="small" />, path: "/customers" },
  { title: "Restaurant requests", icon: <AddCircleIcon fontSize="small" />, path: "/restaurant-request" },
];

const BASE = "/super-admin";

/**
 * Super-admin navigation.
 *
 * Same class of fixes as the other two sidebars: real buttons instead of
 * clickable divs, keys on the map (it used bare `<>` fragments), active-route
 * indication, logout separated from navigation and confirmed, and removal of
 * a stray `<Divider verticle />` (a misspelled, non-existent prop) plus a
 * `console.log` of a `useParams()` id that this route never provides.
 */
const NavList = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isActive = (item) =>
    item.exact
      ? location.pathname === BASE || location.pathname === `${BASE}/`
      : location.pathname.startsWith(`${BASE}${item.path}`);

  const go = (item) => {
    navigate(`${BASE}${item.path}`);
    onNavigate?.();
  };

  const handleLogout = () => {
    dispatch(logout());
    setConfirmLogout(false);
    onNavigate?.();
    navigate("/");
  };

  return (
    <>
      <nav aria-label="Super admin" className="profile-nav__list">
        {MENU.map((item) => (
          <NavItem
            key={item.path}
            icon={item.icon}
            label={item.title}
            active={isActive(item)}
            onClick={() => go(item)}
          />
        ))}

        <div className="profile-nav__spacer" />

        <NavItem
          icon={<LogoutIcon fontSize="small" />}
          label="Log out"
          onClick={() => setConfirmLogout(true)}
          className="profile-nav__item profile-nav__item--danger"
        />
      </nav>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Log out of Foody?"
        confirmLabel="Log out"
      />
    </>
  );
};

export const SuperAdminSidebarStatic = () => (
  <aside className="profile-nav profile-nav--static">
    <NavList />
  </aside>
);

export default function SuperAdminSidebar({ handleClose, open }) {
  return (
    <Drawer anchor="left" open={Boolean(open)} onClose={handleClose}>
      <div className="profile-nav profile-nav--drawer">
        <div className="flex items-center justify-between px-4 pb-3">
          <span className="account-page-eyebrow" style={{ margin: 0 }}>
            Super admin
          </span>
          <IconButton onClick={handleClose} aria-label="Close navigation menu">
            <CloseIcon />
          </IconButton>
        </div>
        <NavList onNavigate={handleClose} />
      </div>
    </Drawer>
  );
}
