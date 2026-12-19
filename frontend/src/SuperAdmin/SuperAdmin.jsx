import React, { useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Button, useMediaQuery } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";

import SuperAdminSidebar, {
  SuperAdminSidebarStatic,
} from "./SuperAdminSideBar";
import SuperAdminDashboard from "./SuperAdminDashboard/SuperAdminDashboard";
import Customers from "./SuperAdminCustomerTable/Customers";
import SuperAdminRestaurant from "./Restaurants/SuperAdminRestaurant";
import RestaurantRequest from "./RestaurantRequest/RestaurantRequest";
import NotFound from "../customers/pages/NotFound/NotFound";

/**
 * Super-admin shell.
 *
 * STILL UNROUTED: no route in Routers.jsx mounts this component, so the
 * whole area remains unreachable. That was deliberately left out of scope;
 * wiring it up is a one-line route addition whenever you want it.
 *
 * Fixed here regardless:
 *  - `<SuperAdminSidebar />` was rendered with no props, exactly like the
 *    customer ProfileNavigation bug — so its temporary drawer could never
 *    open below 1080px, and unlike the admin area there was no navbar with a
 *    trigger either.
 *  - The content pane was a fixed `w-[80vw]` with NO `lg:` prefix, so it was
 *    80% of the viewport at every width, including mobile.
 *  - The sidebar linked to "/" (Dashboard) but no `/` route was declared.
 *  - Seven commented-out imports.
 */
const SuperAdmin = () => {
  const isDesktop = useMediaQuery("(min-width:1024px)");
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="admin-shell lg:flex">
      {isDesktop ? (
        <SuperAdminSidebarStatic />
      ) : (
        <SuperAdminSidebar
          open={navOpen}
          handleClose={() => setNavOpen(false)}
        />
      )}

      <main className="admin-shell__content" id="main-content" tabIndex={-1}>
        {!isDesktop && (
          <div className="account-shell__mobile-bar">
            <Button
              onClick={() => setNavOpen(true)}
              startIcon={<MenuIcon />}
              variant="outlined"
              size="small"
              aria-expanded={navOpen}
            >
              Admin menu
            </Button>
          </div>
        )}

        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<SuperAdminDashboard />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/restaurants" element={<SuperAdminRestaurant />} />
          <Route path="/restaurant-request" element={<RestaurantRequest />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
};

export default SuperAdmin;
