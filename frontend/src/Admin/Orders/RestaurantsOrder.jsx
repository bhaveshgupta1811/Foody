import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Card,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
} from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import OrdersTable from "./OrderTable";
import { fetchRestaurantsOrder } from "../../State/Admin/Order/restaurants.order.action";
import { SectionHeader, StatusChip } from "../../components/ui";

/* The filter previously offered only Pending / Completed / All, with
   OUT_FOR_DELIVERY and DELIVERED commented out — even though OrderTable sets
   all four. An order moved to "Out for delivery" could therefore not be
   filtered for at all. All four are now selectable. */
const ORDER_STATUS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "PENDING" },
  { label: "Out for delivery", value: "OUT_FOR_DELIVERY" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Completed", value: "COMPLETED" },
];

const RestaurantsOrder = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");
  const restaurantId = usersRestaurant?.id;

  const searchParams = new URLSearchParams(decodeURIComponent(location.search));
  const filterValue = searchParams.get("order_status");

  useEffect(() => {
    if (!restaurantId) return;
    dispatch(
      fetchRestaurantsOrder({
        restaurantId,
        orderStatus: filterValue,
        jwt,
      })
    );
  }, [dispatch, restaurantId, filterValue, jwt]);

  const handleFilter = (event, value) => {
    const next = new URLSearchParams(location.search);
    if (value === "all") {
      next.delete("order_status");
    } else {
      next.set("order_status", value);
    }
    const query = next.toString();
    navigate({ search: query ? `?${query}` : "" });
  };

  return (
    <div className="admin-orders-page p-4">
      <Card className="admin-order-filter-card p-5">
        <SectionHeader
          icon={<ReceiptLongIcon />}
          eyebrow="Restaurant orders"
          title="Order status"
          className="admin-section-heading"
          action={<StatusChip status={filterValue || "all"} label={filterValue ? undefined : "All"} />}
        />

        <FormControl component="fieldset" sx={{ mt: 2.5 }}>
          {/* The RadioGroup had no label of any kind. */}
          <FormLabel
            component="legend"
            sx={{ fontSize: "0.78rem", mb: 1, color: "var(--text-muted)" }}
          >
            Filter by status
          </FormLabel>
          <RadioGroup
            row
            name="order_status"
            value={filterValue || "all"}
            onChange={handleFilter}
          >
            {ORDER_STATUS.map((item) => (
              <FormControlLabel
                key={item.value}
                value={item.value}
                control={<Radio size="small" />}
                label={item.label}
              />
            ))}
          </RadioGroup>
        </FormControl>
      </Card>

      <OrdersTable name="All orders" />
    </div>
  );
};

export default RestaurantsOrder;
