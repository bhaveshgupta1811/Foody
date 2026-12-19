import React from "react";

/**
 * Sidebar / drawer navigation item.
 *
 * Replaces the clickable `<div onClick>` used by all three sidebars
 * (AdminSidebar, SuperAdminSideBar, ProfileNavigation). The whole codebase
 * previously contained ZERO `onKeyDown` and ZERO `tabIndex` — so none of the
 * navigation was reachable by keyboard at all.
 *
 * A real <button> gets Enter/Space, focus order and the focus ring for free,
 * and `aria-current="page"` gives the active state to screen readers. No
 * sidebar had any active-route indication before.
 */
const NavItem = ({
  icon,
  label,
  active = false,
  onClick,
  className = "profile-nav__item",
  ...rest
}) => (
  <button
    type="button"
    onClick={onClick}
    className={className}
    aria-current={active ? "page" : undefined}
    {...rest}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default NavItem;
