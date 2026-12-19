import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import StorefrontIcon from "@mui/icons-material/Storefront";

import RestaurantCard from "./RestaurantCard";
import AddRestaurantCard from "./AddRestaurantCard";
import { getRestaurantByUserId } from "../../State/Customers/Restaurant/restaurant.action";
import { SectionHeader } from "../../components/ui";
import { stagger } from "../../theme/motion";

/**
 * Restaurant workspace.
 *
 * NOTE: this component is currently not reachable by any route — its job was
 * absorbed by the AdminRouters gate, which sends owners straight to the
 * dashboard or the onboarding form. It is retheme-only here; wiring it up
 * would be a routing decision, not a styling one.
 *
 * `dispatch(getRestaurantByUserId())` was called with no JWT at all, so the
 * request always came back 401.
 */
const AdminDashboard = () => {
  const dispatch = useDispatch();
  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  useEffect(() => {
    if (jwt) dispatch(getRestaurantByUserId(jwt));
  }, [dispatch, jwt]);

  const restaurants = useMemo(() => {
    if (Array.isArray(usersRestaurant)) return usersRestaurant;
    return usersRestaurant ? [usersRestaurant] : [];
  }, [usersRestaurant]);

  return (
    <div className="restaurant-dashboard admin-dashboard-page min-h-screen px-4 py-6 lg:px-20">
      <div className="dashboard-hero admin-dashboard-hero" style={{ marginBottom: 24 }}>
        <SectionHeader
          icon={<StorefrontIcon />}
          eyebrow="Workspace"
          title="Your restaurants"
          className="admin-section-heading"
        />
        <p className="dashboard-hero__subtitle">
          Manage your restaurant, its open status and its dashboard from here.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {restaurants.map((item, index) => (
          <div className="stagger anim-fade-up" style={stagger(index)} key={item.id}>
            <RestaurantCard item={item} />
          </div>
        ))}
        {restaurants.length < 1 && <AddRestaurantCard />}
      </div>
    </div>
  );
};

export default AdminDashboard;
