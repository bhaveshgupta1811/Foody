import React, { useState } from "react";
import { Drawer, IconButton } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import CloseIcon from "@mui/icons-material/Close";
import LogoutIcon from "@mui/icons-material/Logout";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ShopTwoIcon from "@mui/icons-material/ShopTwo";
import EventIcon from "@mui/icons-material/Event";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import CategoryIcon from "@mui/icons-material/Category";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import StorefrontIcon from "@mui/icons-material/Storefront";

import { logout } from "../State/Authentication/Action";
import { ConfirmDialog, NavItem } from "../components/ui";

const MENU = [
  { title: "Dashboard", icon: <DashboardIcon fontSize="small" />, path: "/", exact: true },
  { title: "Orders", icon: <ShoppingBagIcon fontSize="small" />, path: "/orders" },
  { title: "Menu", icon: <ShopTwoIcon fontSize="small" />, path: "/menu" },
  { title: "Food category", icon: <CategoryIcon fontSize="small" />, path: "/category" },
  { title: "Ingredients", icon: <FastfoodIcon fontSize="small" />, path: "/ingredients" },
  { title: "Events", icon: <EventIcon fontSize="small" />, path: "/event" },
  { title: "Details", icon: <AdminPanelSettingsIcon fontSize="small" />, path: "/details" },
];

const BASE = "/admin/restaurant";

/**
 * Restaurant-owner navigation.
 *
 * Fixes:
 *  - Items were clickable `<div>`s mapped inside a bare `<>` fragment with no
 *    key — unreachable by keyboard and noisy in the console.
 *  - There was no active-route indication of any kind.
 *  - Logout was a menu entry with `path: "/"`, so clicking it first navigated
 *    to the dashboard and then logged out. It is now separated from
 *    navigation and asks for confirmation.
 *  - Dropped a dead `else if (item.title === "Restaurants")` branch for a
 *    menu entry that does not exist.
 */
const NavList = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isActive = (item) => {
    const full = `${BASE}${item.path}`;
    if (item.exact) {
      return location.pathname === BASE || location.pathname === `${BASE}/`;
    }
    return location.pathname.startsWith(full);
  };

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
      <nav aria-label="Restaurant dashboard" className="profile-nav__list">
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
          icon={<StorefrontIcon fontSize="small" />}
          label="Customer site"
          onClick={() => {
            navigate("/");
            onNavigate?.();
          }}
        />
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
        description="You will need to sign in again to manage your restaurant."
        confirmLabel="Log out"
      />
    </>
  );
};

/** Desktop: sticky sidebar. */
export const AdminSidebarStatic = () => (
  <aside className="profile-nav profile-nav--static">
    <NavList />
  </aside>
);

/** Mobile: controlled drawer. */
export default function AdminSidebar({ handleClose, open }) {
  return (
    <Drawer anchor="left" open={Boolean(open)} onClose={handleClose}>
      <div className="profile-nav profile-nav--drawer">
        <div className="flex items-center justify-between px-4 pb-3">
          <span className="account-page-eyebrow" style={{ margin: 0 }}>
            Restaurant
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
