import React, { Suspense, lazy, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useMediaQuery } from "@mui/material";

import AdminSidebar, { AdminSidebarStatic } from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";
import RestaurantDashboard from "./Dashboard/RestaurantDashboard";
import NotFound from "../customers/pages/NotFound/NotFound";
import { StatSkeleton } from "../components/ui";

import {
  getIngredientCategory,
  getIngredientsOfRestaurant,
} from "../State/Admin/Ingredients/Action";
import { getRestaurantsCategory } from "../State/Customers/Restaurant/restaurant.action";
import { fetchRestaurantsOrder } from "../State/Admin/Order/restaurants.order.action";

/* Code-split the heavy admin screens. AddMenuForm and Events pull in the
   whole @mui/x-date-pickers + dayjs stack, which previously shipped in the
   main bundle on the customer landing page. */
const RestaurantsOrder = lazy(() => import("./Orders/RestaurantsOrder"));
const RestaurantsMenu = lazy(() => import("./Food/RestaurantsMenu"));
const AddMenuForm = lazy(() => import("./Food/AddMenuForm"));
const CreateRestaurantForm = lazy(() =>
  import("./AddRestaurants/CreateRestaurantForm")
);
const Events = lazy(() => import("./Events/Events"));
const Ingredients = lazy(() => import("./Ingredients/Ingredients"));
const Category = lazy(() => import("./Category/Category"));
const Details = lazy(() => import("./Details/Details"));

const Admin = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const isDesktop = useMediaQuery("(min-width:1024px)");
  const [openSideBar, setOpenSideBar] = useState(false);

  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");
  const restaurantId = usersRestaurant?.id;

  useEffect(() => {
    if (!restaurantId) return;
    dispatch(getIngredientCategory({ jwt, id: restaurantId }));
    dispatch(getIngredientsOfRestaurant({ jwt, id: restaurantId }));
    dispatch(getRestaurantsCategory({ jwt, restaurantId }));
    dispatch(fetchRestaurantsOrder({ restaurantId, jwt }));
  }, [dispatch, restaurantId, jwt]);

  return (
    <div className="admin-shell">
      <AdminNavbar handleOpenSideBar={() => setOpenSideBar(true)} />

      <div className="lg:flex">
        {isDesktop ? (
          <AdminSidebarStatic />
        ) : (
          <AdminSidebar
            handleClose={() => setOpenSideBar(false)}
            open={openSideBar}
          />
        )}

        {/* Was a fixed `lg:w-[80vw]`, which left a gap next to the sidebar at
            wide viewports and overflowed at narrow ones. */}
        <main id="main-content" className="admin-shell__content" tabIndex={-1}>
          <Suspense
            fallback={
              <div style={{ padding: 24 }}>
                <StatSkeleton count={4} />
              </div>
            }
          >
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<RestaurantDashboard />} />
              <Route path="/orders" element={<RestaurantsOrder />} />
              <Route path="/menu" element={<RestaurantsMenu />} />
              <Route path="/add-menu" element={<AddMenuForm />} />
              <Route path="/add-restaurant" element={<CreateRestaurantForm />} />
              <Route path="/event" element={<Events />} />
              <Route path="/ingredients" element={<Ingredients />} />
              <Route path="/category" element={<Category />} />
              <Route path="/details" element={<Details />} />
              {/* There was no catch-all, so /admin/restaurant/typo rendered
                  the chrome with a blank body. */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default Admin;
