import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Drawer, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import LogoutIcon from "@mui/icons-material/Logout";
import FavoriteIcon from "@mui/icons-material/Favorite";
import HomeIcon from "@mui/icons-material/Home";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import NotificationsIcon from "@mui/icons-material/Notifications";
import EventIcon from "@mui/icons-material/Event";
import PersonIcon from "@mui/icons-material/Person";

import { logout } from "../../../State/Authentication/Action";
import { ConfirmDialog, NavItem } from "../../../components/ui";

/* Explicit paths. These were previously derived with
   `item.title.toLowerCase()`, which happened to work but silently breaks the
   moment a label is reworded or contains a space. */
const MENU = [
  { title: "Profile", path: "/my-profile", icon: <PersonIcon fontSize="small" />, exact: true },
  { title: "Orders", path: "/my-profile/orders", icon: <ShoppingBagIcon fontSize="small" /> },
  { title: "Favourites", path: "/my-profile/favorites", icon: <FavoriteIcon fontSize="small" /> },
  { title: "Addresses", path: "/my-profile/address", icon: <HomeIcon fontSize="small" /> },
  { title: "Payments", path: "/my-profile/payments", icon: <AccountBalanceWalletIcon fontSize="small" /> },
  { title: "Notifications", path: "/my-profile/notification", icon: <NotificationsIcon fontSize="small" /> },
  { title: "Events", path: "/my-profile/events", icon: <EventIcon fontSize="small" /> },
];

/**
 * Account navigation.
 *
 * Previously this rendered a <Drawer> whose `open` prop came from props that
 * Profile.jsx never passed. Below 1080px the drawer was `temporary` and
 * `open` was `undefined`, so Orders, Favourites, Addresses, Payments,
 * Notifications, Events and Logout were ALL unreachable on mobile — and the
 * customer navbar had no trigger to open it either.
 *
 * The drawer is now controlled by Profile, and the desktop case is a plain
 * sticky <nav> rather than a permanent Drawer (which only existed to share
 * one component between the two cases, at the cost of the z-index and layout
 * workarounds that came with it).
 */
const NavList = ({ onNavigate }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const isActive = (item) =>
    item.exact
      ? location.pathname === item.path || location.pathname === `${item.path}/`
      : location.pathname.startsWith(item.path);

  const go = (path) => {
    navigate(path);
    onNavigate?.();
  };

  const handleLogout = () => {
    /* The old flow navigated to /my-profile/logout first — an unmatched
       route — producing a blank flash before the real redirect. */
    dispatch(logout());
    setConfirmLogout(false);
    onNavigate?.();
    navigate("/");
  };

  return (
    <>
      <nav aria-label="Account" className="profile-nav__list">
        {MENU.map((item) => (
          <NavItem
            key={item.path}
            icon={item.icon}
            label={item.title}
            active={isActive(item)}
            onClick={() => go(item.path)}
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
        description="You will need to sign in again to see your orders and cart."
        confirmLabel="Log out"
      />
    </>
  );
};

/** Desktop: a sticky sidebar. */
export const ProfileSidebar = () => (
  <aside className="profile-nav profile-nav--static">
    <NavList />
  </aside>
);

/** Mobile: a controlled drawer. */
const ProfileNavigation = ({ open, handleClose }) => (
  <Drawer anchor="left" open={Boolean(open)} onClose={handleClose}>
    <div className="profile-nav profile-nav--drawer">
      <div className="flex items-center justify-between px-4 pb-3">
        <span className="account-page-eyebrow" style={{ margin: 0 }}>
          My account
        </span>
        <IconButton onClick={handleClose} aria-label="Close account menu">
          <CloseIcon />
        </IconButton>
      </div>
      <NavList onNavigate={handleClose} />
    </div>
  </Drawer>
);

export default ProfileNavigation;
