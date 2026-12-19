import React from "react";
import { useSelector } from "react-redux";
import { Grid } from "@mui/material";
import StorefrontIcon from "@mui/icons-material/Storefront";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

import { SectionHeader } from "../../components/ui";

/**
 * Super-admin overview.
 *
 * This component previously returned an empty `<div></div>`, while the
 * sidebar linked to it. It now shows counts derived from data already in the
 * store — no new endpoints are invented, so anything the API does not supply
 * simply is not shown.
 */
const SuperAdminDashboard = () => {
  const restaurants = useSelector((store) => store.restaurant.restaurants);
  const customers = useSelector((store) => store.superAdmin.customers);

  const owners = (customers || []).filter(
    (c) => c.role === "ROLE_RESTAURANT_OWNER"
  ).length;

  const stats = [
    {
      title: "Restaurants",
      value: restaurants?.length ?? 0,
      helper: "Listed on the platform",
      icon: <StorefrontIcon />,
      accent: "stat--accent",
    },
    {
      title: "Customers",
      value: customers?.length ?? 0,
      helper: "Registered accounts",
      icon: <PeopleAltIcon />,
      accent: "stat--info",
    },
    {
      title: "Restaurant owners",
      value: owners,
      helper: "Accounts with owner role",
      icon: <AdminPanelSettingsIcon />,
      accent: "stat--success",
    },
  ];

  return (
    <div className="restaurant-dashboard min-h-screen px-4 py-6 lg:px-8">
      <SectionHeader
        icon={<AdminPanelSettingsIcon />}
        eyebrow="Platform"
        title="Super admin overview"
        className="admin-section-heading"
      />

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} lg={4} key={stat.title}>
            <div
              className={`dashboard-stat ${stat.accent}`}
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="dashboard-stat__label">{stat.title}</p>
                  <p className="dashboard-stat__value">{stat.value}</p>
                </div>
                <div className="dashboard-stat__icon">{stat.icon}</div>
              </div>
              <div className="dashboard-stat__helper">
                <span>{stat.helper}</span>
              </div>
            </div>
          </Grid>
        ))}
      </Grid>
    </div>
  );
};

export default SuperAdminDashboard;
