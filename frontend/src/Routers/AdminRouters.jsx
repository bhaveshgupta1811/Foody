import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";

import Admin from "../Admin/Admin";
import CreateRestaurantForm from "../Admin/AddRestaurants/CreateRestaurantForm";
import { EmptyState, StatSkeleton } from "../components/ui";

/**
 * Restaurant-owner area gate.
 *
 * This was previously a single ternary on `restaurant.usersRestaurant` with
 * no auth check whatsoever — so a signed-out visitor who typed
 * /admin/restaurant was shown the "Add your restaurant" form, which they
 * could fill in and submit only to get a 401 with no explanation.
 *
 * IMPORTANT: this is a UX gate, not a security boundary. Access control is
 * enforced server-side by AppConfig, which requires the RESTAURANT_OWNER or
 * ADMIN role for /api/admin/**. This only decides what to render.
 *
 * It also dropped four unused imports (AdminDashboard, SuperAdmin, NotFound,
 * Routes/Route) — the nested <Routes> wrapper was redundant because Admin
 * declares its own.
 */
const AdminRouters = () => {
  const navigate = useNavigate();

  const user = useSelector((store) => store.auth.user);
  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  /* No session at all. */
  if (!jwt) {
    return (
      <div className="account-page flex items-center justify-center" style={{ minHeight: "80dvh" }}>
        <EmptyState
          animation={null}
          icon={LockOutlinedIcon}
          title="Sign in to manage your restaurant"
          description="The restaurant dashboard is only available to signed-in restaurant owners."
          actionLabel="Sign in"
          onAction={() => navigate("/account/login")}
        />
      </div>
    );
  }

  /* Session exists but the profile has not arrived yet — App.js is still
     hydrating. Showing the onboarding form here would be wrong. */
  if (!user) {
    return (
      <div style={{ padding: 24 }}>
        <StatSkeleton count={4} />
      </div>
    );
  }

  /* Signed in, but as a customer. */
  if (user.role !== "ROLE_RESTAURANT_OWNER" && user.role !== "ROLE_ADMIN") {
    return (
      <div className="account-page flex items-center justify-center" style={{ minHeight: "80dvh" }}>
        <EmptyState
          animation={null}
          icon={StorefrontOutlinedIcon}
          title="This area is for restaurant owners"
          description="Your account is set up as a customer. Register a restaurant-owner account to list and manage a restaurant."
          actionLabel="Back to Foody"
          onAction={() => navigate("/")}
        />
      </div>
    );
  }

  /* Owner with no restaurant yet — onboarding. */
  return usersRestaurant ? <Admin /> : <CreateRestaurantForm />;
};

export default AdminRouters;
