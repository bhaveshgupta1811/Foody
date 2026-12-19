import React from "react";
import { useSelector } from "react-redux";
import {
  Avatar,
  Box,
  Card,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import StorefrontIcon from "@mui/icons-material/Storefront";

import { EmptyState, TableSkeleton } from "../../components/ui";

/**
 * All restaurants (super-admin view).
 *
 * NOTE: the whole SuperAdmin area is still unrouted — no route mounts
 * <SuperAdmin>. This pass rethemes it and fixes its defects so it is correct
 * if and when it is wired up.
 *
 * Fixes:
 *  - `src={item.imageUrl}` read a field that does not exist on the restaurant
 *    model (it exposes `images[]`), so every banner was broken.
 *  - `key={item.name}` keyed rows by a non-unique field.
 *  - `item.owner.fullName`, `item.address.city` and
 *    `item.contactInformation.email` were unguarded and threw on partial
 *    records.
 *  - Rendered `{item.brand}`, a field this model does not have.
 *  - Had an empty `useEffect(() => {}, [])` and an unused
 *    `handleDeleteProduct`, plus a stale `getMenuItemsByRestaurantId` import.
 *    It fetches nothing and relies on the list already being in the store.
 */
const RestaurantTable = ({ isDashboard, name }) => {
  const restaurants = useSelector((store) => store.restaurant.restaurants);
  const loading = useSelector((store) => store.restaurant.loading);

  const list = restaurants || [];
  const rows = isDashboard ? list.slice(0, 7) : list;
  const columnCount = isDashboard ? 5 : 6;

  const renderBody = () => {
    if (loading && !list.length) {
      return <TableSkeleton rows={5} columns={columnCount} />;
    }

    if (!rows.length) {
      return (
        <TableRow>
          <TableCell colSpan={columnCount} sx={{ border: 0, p: 0 }}>
            <EmptyState
              animation="no-results"
              size={120}
              title="No restaurants listed"
              description="Restaurants appear here once owners complete onboarding."
            />
          </TableCell>
        </TableRow>
      );
    }

    return rows.map((item) => (
      <TableRow hover key={item.id}>
        <TableCell>
          <Avatar alt={item.name} src={item.images?.[0]} variant="rounded">
            <StorefrontIcon fontSize="small" />
          </Avatar>
        </TableCell>

        <TableCell>
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
              {item.name}
            </Typography>
            {item.openingHours && (
              <Typography variant="caption" sx={{ color: "var(--text-muted)" }}>
                {item.openingHours}
              </Typography>
            )}
          </Box>
        </TableCell>

        <TableCell sx={{ textAlign: "center" }}>
          {item.owner?.fullName || "—"}
        </TableCell>
        <TableCell sx={{ textAlign: "center" }}>
          {item.cuisineType || "—"}
        </TableCell>
        <TableCell sx={{ textAlign: "center" }}>
          {item.address?.city || "—"}
        </TableCell>

        {!isDashboard && (
          <TableCell sx={{ textAlign: "center" }}>
            {item.contactInformation?.email || "—"}
          </TableCell>
        )}
      </TableRow>
    ));
  };

  return (
    <Box width="100%">
      <Card className="admin-food-card mt-1">
        <CardHeader
          title={name}
          avatar={<StorefrontIcon sx={{ color: "var(--accent-text)" }} />}
          subheader={list.length ? `${list.length} total` : undefined}
          sx={{ pt: 2, alignItems: "center" }}
        />
        <TableContainer className="table-scroll">
          <Table aria-label={name || "Restaurants"} sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow>
                <TableCell>Banner</TableCell>
                <TableCell>Name</TableCell>
                <TableCell sx={{ textAlign: "center" }}>Owner</TableCell>
                <TableCell sx={{ textAlign: "center" }}>Cuisine type</TableCell>
                <TableCell sx={{ textAlign: "center" }}>Location</TableCell>
                {!isDashboard && (
                  <TableCell sx={{ textAlign: "center" }}>Contact</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>{renderBody()}</TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default RestaurantTable;
