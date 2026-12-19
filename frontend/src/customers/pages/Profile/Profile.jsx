import React, { useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { Button, useMediaQuery } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";

import ProfileNavigation, {
  ProfileSidebar,
} from "../../components/ProfileNavigation/ProfileNavigation";
import Orders from "../Orders/Orders";
import UsersAddresses from "../UsersAdresses/UsersAddresses";
import Favorite from "../Favorite/Favorite";
import UserProfile from "./UserProfile";
import CustomerEvents from "./CustomerEvents";
import Notifications from "./Notifications";
import NotFound from "../NotFound/NotFound";

/**
 * Account shell.
 *
 * Now owns the mobile drawer state and renders a trigger for it. Previously
 * it rendered `<ProfileNavigation />` with no props at all, which left the
 * entire account menu unreachable below 1080px — the single worst UX defect
 * in the app.
 *
 * Also adds a catch-all so an unknown /my-profile/* path renders the 404
 * instead of the shell with a blank content pane.
 */
const Profile = () => {
  const isDesktop = useMediaQuery("(min-width:1024px)");
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="account-shell lg:flex">
      {isDesktop ? (
        <ProfileSidebar />
      ) : (
        <ProfileNavigation
          open={navOpen}
          handleClose={() => setNavOpen(false)}
        />
      )}

      <div className="account-shell__content">
        {!isDesktop && (
          <div className="account-shell__mobile-bar">
            <Button
              onClick={() => setNavOpen(true)}
              startIcon={<MenuIcon />}
              variant="outlined"
              size="small"
              aria-expanded={navOpen}
            >
              Account menu
            </Button>
          </div>
        )}

        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<UserProfile />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/address" element={<UsersAddresses />} />
          <Route path="/favorites" element={<Favorite />} />
          <Route path="/payments" element={<Orders />} />
          <Route path="/events" element={<CustomerEvents />} />
          <Route path="/notification" element={<Notifications />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
};

export default Profile;
