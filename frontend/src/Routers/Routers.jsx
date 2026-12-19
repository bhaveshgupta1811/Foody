import React from "react";
import { Route, Routes } from "react-router-dom";
import CustomerRoutes from "./CustomerRoutes";
import AdminRouters from "./AdminRouters";

/* Six unused imports were removed from this file (Admin, AdminDashboard,
   SuperAdmin, NotFound, IngredientsList, CreateRestaurantForm) along with a
   `useSelector((store) => store)` that subscribed the top-level router to
   every action in the app without reading anything from it. */
const Routers = () => (
  <Routes>
    <Route path="/admin/restaurant/*" element={<AdminRouters />} />
    <Route path="/*" element={<CustomerRoutes />} />
  </Routes>
);

export default Routers;
