import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Avatar,
  Badge,
  Divider,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  useMediaQuery,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";
import PersonIcon from "@mui/icons-material/Person";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import LogoutIcon from "@mui/icons-material/Logout";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";

import "./Navbar.css";
import Auth from "../../pages/Auth/Auth";
import { logout } from "../../../State/Authentication/Action";
import { ThemeToggle, ConfirmDialog } from "../../../components/ui";

const NAV_LINKS = [
  { label: "Home", path: "/", icon: <HomeOutlinedIcon fontSize="small" /> },
  { label: "Search", path: "/search", icon: <SearchIcon fontSize="small" /> },
  {
    label: "My Orders",
    path: "/my-profile/orders",
    icon: <ReceiptLongOutlinedIcon fontSize="small" />,
    requiresAuth: true,
  },
  {
    label: "Favourites",
    path: "/my-profile/favorites",
    icon: <FavoriteBorderIcon fontSize="small" />,
    requiresAuth: true,
  },
];

/**
 * Customer top bar.
 *
 * Previously a saturated pink block with no nav links at all (the only one
 * was commented out), no mobile navigation whatsoever — the bar was byte-for
 * -byte identical at 320px and 1920px — and no way for a ROLE_CUSTOMER to log
 * out, because the avatar <Menu> only opened for ROLE_ADMIN.
 *
 * Also fixed here:
 *  - `aria-controls` pointed at "demo-positioned-menu" while the <Menu> id was
 *    "basic-menu"; `aria-labelledby` pointed at "basic-button" while the
 *    trigger id was "demo-positioned-button". Both references were dangling.
 *  - `<li className="logo">` sat outside any list, and Navbar.css killed
 *    list-style globally for the entire app to hide the resulting bullet.
 *  - `<Badge color="black">` relied on a non-standard palette key, producing
 *    an unstyled `MuiBadge-colorblack` class.
 */
const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const user = useSelector((store) => store.auth.user);
  const cartItems = useSelector((store) => store.cart.cartItems);

  const isDesktop = useMediaQuery("(min-width:1024px)");
  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const menuOpen = Boolean(anchorEl);
  const isOwner =
    user?.role === "ROLE_RESTAURANT_OWNER" || user?.role === "ROLE_ADMIN";

  /* Elevate the bar once the page has scrolled, so it separates from content
     without carrying a permanent shadow. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close the mobile drawer whenever navigation happens. */
  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  const go = (path) => {
    navigate(path);
    setAnchorEl(null);
    setDrawerOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    setConfirmLogout(false);
    setAnchorEl(null);
    setDrawerOpen(false);
    navigate("/");
  };

  const requireAuth = (path) => {
    if (!user) {
      navigate("/account/login");
      return;
    }
    go(path);
  };

  const visibleLinks = NAV_LINKS.filter((l) => !l.requiresAuth || user);
  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  const cartCount = cartItems?.length || 0;

  return (
    <header className={`app-navbar ${scrolled ? "app-navbar--scrolled" : ""}`}>
      <div className="flex items-center gap-2 lg:gap-8">
        {!isDesktop && (
          <IconButton
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            sx={{ ml: -1 }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <button
          type="button"
          onClick={() => go("/")}
          className="app-logo"
          aria-label="Foody home"
          style={{ border: 0, background: "none", cursor: "pointer" }}
        >
          <span className="app-logo__mark" aria-hidden="true">
            F
          </span>
          Foody
        </button>

        {isDesktop && (
          <nav aria-label="Main" className="flex items-center gap-7">
            {visibleLinks.map((link) => (
              <button
                key={link.path}
                type="button"
                className="nav-link"
                aria-current={isActive(link.path) ? "page" : undefined}
                onClick={() =>
                  link.requiresAuth ? requireAuth(link.path) : go(link.path)
                }
              >
                {link.label}
              </button>
            ))}
          </nav>
        )}
      </div>

      <div className="flex items-center gap-1 lg:gap-2">
        <ThemeToggle />

        <Tooltip title="Search dishes and restaurants">
          <IconButton onClick={() => go("/search")} aria-label="Search">
            <SearchIcon />
          </IconButton>
        </Tooltip>

        {user?.fullName ? (
          <>
            <Tooltip title="Account">
              <IconButton
                id="account-button"
                aria-controls={menuOpen ? "account-menu" : undefined}
                aria-haspopup="true"
                aria-expanded={menuOpen ? "true" : undefined}
                aria-label={`Account menu for ${user.fullName}`}
                onClick={(e) => setAnchorEl(e.currentTarget)}
              >
                <Avatar
                  sx={{
                    width: 34,
                    height: 34,
                    bgcolor: "var(--accent)",
                    color: "var(--accent-contrast)",
                    fontSize: "0.95rem",
                  }}
                >
                  {user.fullName[0].toUpperCase()}
                </Avatar>
              </IconButton>
            </Tooltip>

            <Menu
              id="account-menu"
              anchorEl={anchorEl}
              open={menuOpen}
              onClose={() => setAnchorEl(null)}
              MenuListProps={{ "aria-labelledby": "account-button" }}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
            >
              <MenuItem disabled sx={{ opacity: "1 !important" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{user.fullName}</div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    {user.email}
                  </div>
                </div>
              </MenuItem>
              <Divider />

              {/* The old menu sent users to /admin or /super-admin, neither of
                  which is a declared route — both 404'd. */}
              {isOwner && (
                <MenuItem onClick={() => go("/admin/restaurant")}>
                  <DashboardOutlinedIcon fontSize="small" sx={{ mr: 1.5 }} />
                  Restaurant dashboard
                </MenuItem>
              )}
              <MenuItem onClick={() => go("/my-profile")}>
                <PersonIcon fontSize="small" sx={{ mr: 1.5 }} />
                My profile
              </MenuItem>
              <MenuItem onClick={() => go("/my-profile/orders")}>
                <ReceiptLongOutlinedIcon fontSize="small" sx={{ mr: 1.5 }} />
                My orders
              </MenuItem>
              <Divider />
              <MenuItem onClick={() => setConfirmLogout(true)}>
                <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} />
                Log out
              </MenuItem>
            </Menu>
          </>
        ) : (
          <Tooltip title="Sign in">
            <IconButton
              onClick={() => navigate("/account/login")}
              aria-label="Sign in"
            >
              <PersonIcon />
            </IconButton>
          </Tooltip>
        )}

        <Tooltip title="Your cart">
          <IconButton onClick={() => go("/cart")} aria-label={`Cart, ${cartCount} items`}>
            <Badge
              color="primary"
              badgeContent={cartCount}
              /* Pops when the count changes, so adding to cart is felt in
                 the nav as well as on the card. */
              key={cartCount}
              classes={{ badge: cartCount ? "anim-pop" : undefined }}
            >
              <ShoppingCartIcon />
            </Badge>
          </IconButton>
        </Tooltip>
      </div>

      {/* ── Mobile navigation ──────────────────────────────────────────── */}
      <Drawer
        anchor="left"
        open={drawerOpen && !isDesktop}
        onClose={() => setDrawerOpen(false)}
      >
        <div className="nav-drawer">
          <div className="flex items-center justify-between mb-4">
            <span className="app-logo">
              <span className="app-logo__mark" aria-hidden="true">
                F
              </span>
              Foody
            </span>
            <IconButton
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
            >
              <CloseIcon />
            </IconButton>
          </div>

          <nav aria-label="Mobile">
            {visibleLinks.map((link) => (
              <button
                key={link.path}
                type="button"
                className="nav-drawer__item"
                aria-current={isActive(link.path) ? "page" : undefined}
                onClick={() =>
                  link.requiresAuth ? requireAuth(link.path) : go(link.path)
                }
              >
                {link.icon}
                {link.label}
              </button>
            ))}

            {isOwner && (
              <button
                type="button"
                className="nav-drawer__item"
                onClick={() => go("/admin/restaurant")}
              >
                <DashboardOutlinedIcon fontSize="small" />
                Restaurant dashboard
              </button>
            )}
          </nav>

          <Divider sx={{ my: 2 }} />

          {user ? (
            <button
              type="button"
              className="nav-drawer__item"
              onClick={() => setConfirmLogout(true)}
            >
              <LogoutIcon fontSize="small" />
              Log out
            </button>
          ) : (
            <button
              type="button"
              className="nav-drawer__item"
              onClick={() => go("/account/login")}
            >
              <PersonIcon fontSize="small" />
              Sign in
            </button>
          )}
        </div>
      </Drawer>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Log out of Foody?"
        description="You will need to sign in again to see your orders and cart."
        confirmLabel="Log out"
      />

      <Auth handleClose={() => navigate("/")} />
    </header>
  );
};

export default Navbar;
