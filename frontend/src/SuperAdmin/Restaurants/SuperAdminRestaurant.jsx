import React from "react";
import RestaurantTable from "./RestaurantTable";

const SuperAdminRestaurant = () => (
  <div className="admin-food-page p-4">
    <RestaurantTable name="All restaurants" />
  </div>
);

export default SuperAdminRestaurant;
