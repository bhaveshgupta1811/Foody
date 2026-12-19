import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Chip, Grid } from "@mui/material";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import SellIcon from "@mui/icons-material/Sell";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";

import { getMenuItemsByRestaurantId } from "../../State/Customers/Menu/menu.action";
import OrdersTable from "../Orders/OrderTable";
import MenuItemTable from "../Food/MenuItemTable";
import { StatSkeleton, StatusChip } from "../../components/ui";

/* The order pipeline, derived from real order statuses. The previous
   "Service Pulse" section rendered three bars at a hardcoded
   `55 + index * 14`% — numbers that looked like live telemetry but were
   fabricated. These stages map to the statuses OrderTable actually sets. */
const PIPELINE = [
  { key: "PENDING", label: "Pending" },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

const RestaurantDashboard = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const menuItems = useSelector((store) => store.menu.menuItems);
  const menuLoading = useSelector((store) => store.menu.loading);
  const orders = useSelector((store) => store.restaurantsOrder.orders);
  const ordersLoading = useSelector((store) => store.restaurantsOrder.loading);
  const authJwt = useSelector((store) => store.auth.jwt);

  const jwt = authJwt || localStorage.getItem("jwt");
  const restaurantId = id || usersRestaurant?.id;

  useEffect(() => {
    if (!restaurantId) return;
    dispatch(getMenuItemsByRestaurantId({ restaurantId, jwt }));
  }, [dispatch, restaurantId, jwt]);

  const items = useMemo(() => menuItems || [], [menuItems]);
  const orderList = useMemo(() => orders || [], [orders]);

  const totalRevenue = orderList.reduce(
    (sum, order) => sum + Number(order?.totalAmount || 0),
    0
  );
  const pendingOrders = orderList.filter(
    (o) => o?.orderStatus === "PENDING"
  ).length;
  const availableItems = items.filter((item) => item?.available).length;
  const restaurantName = usersRestaurant?.name || "Your restaurant";

  const pipeline = useMemo(() => {
    const total = orderList.length || 1;
    return PIPELINE.map((stage) => {
      const count = orderList.filter(
        (o) => o?.orderStatus === stage.key
      ).length;
      return { ...stage, count, percent: Math.round((count / total) * 100) };
    });
  }, [orderList]);

  const stats = [
    {
      title: "Total revenue",
      value: `₹${totalRevenue.toLocaleString("en-IN")}`,
      helper: `Across ${orderList.length} ${orderList.length === 1 ? "order" : "orders"}`,
      icon: <CurrencyRupeeIcon />,
      accent: "stat--success",
    },
    {
      title: "Orders",
      value: orderList.length,
      helper: `${pendingOrders} pending now`,
      icon: <ReceiptLongIcon />,
      accent: "stat--accent",
    },
    {
      title: "Menu items",
      value: items.length,
      helper: `${availableItems} available`,
      icon: <FastfoodIcon />,
      accent: "stat--warning",
    },
    {
      title: "Menu readiness",
      value: `${items.length ? Math.round((availableItems / items.length) * 100) : 0}%`,
      helper: "Share of items in stock",
      icon: <SellIcon />,
      accent: "stat--info",
    },
  ];

  const isLoading = ordersLoading || menuLoading;

  return (
    <div className="restaurant-dashboard min-h-screen px-3 py-4 sm:px-5 lg:px-6">
      <section className="dashboard-hero admin-dashboard-hero">
        <div className="dashboard-orbit dashboard-orbit-one" />
        <div className="dashboard-orbit dashboard-orbit-two" />

        <div className="dashboard-hero__inner">
          <div style={{ maxWidth: "42rem" }}>
            <Chip
              icon={<span className="live-dot" aria-hidden="true" />}
              label="Live kitchen overview"
              size="small"
              variant="outlined"
              sx={{ mb: 2, pl: 1 }}
            />
            <h1 className="dashboard-hero__title">{restaurantName}</h1>
            <p className="dashboard-hero__subtitle">
              Track orders, menu availability and sales momentum from one
              workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              startIcon={<AddCircleOutlineIcon />}
              variant="contained"
              onClick={() => navigate("/admin/restaurant/add-menu")}
              sx={{ px: 2.5, py: 1.1 }}
            >
              Add menu item
            </Button>
            <Button
              endIcon={<ArrowForwardIcon />}
              variant="outlined"
              onClick={() => navigate("/admin/restaurant/orders")}
              sx={{ px: 2.5, py: 1.1 }}
            >
              View orders
            </Button>
          </div>
        </div>
      </section>

      {/* Stat cards previously showed "Rs. 0" and "0%" during load, which is
          indistinguishable from a restaurant that genuinely has no orders. */}
      {isLoading && !orderList.length && !items.length ? (
        <div style={{ marginTop: 20 }}>
          <StatSkeleton count={4} />
        </div>
      ) : (
        <div className="dashboard-stats">
          {stats.map((stat, index) => (
            <div
              key={stat.title}
              className={`dashboard-stat ${stat.accent}`}
              style={{ animationDelay: `${Math.min(index, 6) * 80}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="dashboard-stat__label">{stat.title}</p>
                  <p className="dashboard-stat__value">{stat.value}</p>
                </div>
                <div className="dashboard-stat__icon">{stat.icon}</div>
              </div>
              <div className="dashboard-stat__helper">
                <TrendingUpIcon sx={{ fontSize: "1rem" }} />
                <span>{stat.helper}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="dashboard-panels">
        <section className="dashboard-panel">
          <div className="dashboard-panel__head">
            <RestaurantMenuIcon sx={{ color: "var(--accent-text)" }} />
            <div>
              <h2 className="dashboard-panel__title">Order pipeline</h2>
              <p className="dashboard-panel__subtitle">
                Where your {orderList.length}{" "}
                {orderList.length === 1 ? "order sits" : "orders sit"} right now.
              </p>
            </div>
          </div>

          {orderList.length === 0 ? (
            <p className="dashboard-panel__empty">
              No orders yet — the pipeline will fill in as they arrive.
            </p>
          ) : (
            <div className="dashboard-pipeline">
              {pipeline.map((stage, index) => (
                <div
                  key={stage.key}
                  className="pulse-step"
                  style={{ animationDelay: `${Math.min(index, 6) * 100}ms` }}
                >
                  <div className="pulse-step__head">
                    <span className="dashboard-stat__label">{stage.label}</span>
                    <span className="pulse-step__count">{stage.count}</span>
                  </div>
                  <div
                    className="pulse-step__track"
                    role="progressbar"
                    aria-valuenow={stage.percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${stage.label}: ${stage.count} of ${orderList.length} orders`}
                  >
                    <div
                      className="service-meter"
                      style={{ width: `${stage.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel__head">
            <Inventory2OutlinedIcon sx={{ color: "var(--warning)" }} />
            <div>
              <h2 className="dashboard-panel__title">Kitchen focus</h2>
              <p className="dashboard-panel__subtitle">
                {availableItems} {availableItems === 1 ? "item" : "items"} ready
                to sell.
              </p>
            </div>
          </div>

          <div className="dashboard-focus">
            {items.slice(0, 4).map((item, index) => (
              <div
                key={item.id || item.name}
                className="menu-spark"
                style={{ animationDelay: `${Math.min(index, 6) * 90}ms` }}
              >
                <span className="menu-spark__name">{item.name}</span>
                <StatusChip
                  status={item.available ? "COMPLETED" : "PENDING"}
                  // StatusChip maps statuses; override the label for stock.
                  label={item.available ? "In stock" : "Restock"}
                />
              </div>
            ))}
            {items.length === 0 && (
              <p className="dashboard-panel__empty">
                Add menu items to see kitchen focus here.
              </p>
            )}
          </div>
        </section>
      </div>

      <Grid container spacing={2} className="dashboard-table-grid" sx={{ mt: 0.5 }}>
        <Grid lg={6} xs={12} item>
          <OrdersTable name="Recent orders" isDashboard />
        </Grid>
        <Grid lg={6} xs={12} item>
          <MenuItemTable isDashboard name="Recently added menu" />
        </Grid>
      </Grid>
    </div>
  );
};

export default RestaurantDashboard;
