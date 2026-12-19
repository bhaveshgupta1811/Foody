import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Avatar,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";

import {
  deleteRestaurant,
  updateRestaurantStatus,
} from "../../State/Customers/Restaurant/restaurant.action";
import { ConfirmDialog, SmartImage, useNotify } from "../../components/ui";

/**
 * Admin restaurant card.
 *
 * Fixes (all three were silent failures):
 *  - `deleteRestaurant(item.id)` and `updateRestaurantStatus(item.id)` passed
 *    a bare id to thunks that destructure `({ restaurantId, jwt })`, so both
 *    requested `/api/admin/restaurant/undefined` with no Authorization
 *    header. Every delete and open/close from this card failed.
 *  - `src={item.imageUrl}` read a field the restaurant model does not have
 *    (it exposes `images[]`), so the image was permanently broken.
 *  - Deletion had no confirmation — note that the reducer's
 *    DELETE_RESTAURANT_SUCCESS handler also calls `.filter()` on
 *    `usersRestaurant`, which is an object, so a successful delete throws in
 *    the reducer. That is a state-layer bug and is listed in the summary
 *    rather than changed here.
 *  - The avatar was a hardcoded "Z" (from "Zosh").
 */
export default function RestaurantCard({ item }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { notify } = useNotify();
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [confirmDelete, setConfirmDelete] = useState(false);
  const isOpen = Boolean(item.open);

  const handleDeleteRestaurant = () => {
    dispatch(deleteRestaurant({ restaurantId: item.id, jwt }));
    notify(`${item.name} deleted`, "info");
    setConfirmDelete(false);
  };

  const handleUpdateRestaurantStatus = () => {
    dispatch(updateRestaurantStatus({ restaurantId: item.id, jwt }));
    notify(
      `${item.name} is now ${isOpen ? "closed" : "open"}`,
      "success"
    );
  };

  return (
    <>
      <Card
        className="dashboard-stat admin-restaurant-card"
        sx={{ width: 345, maxWidth: "100%", m: "0.25rem" }}
      >
        <CardHeader
          avatar={
            <Avatar
              sx={{ bgcolor: "var(--accent)", color: "var(--accent-contrast)" }}
            >
              {item.name?.[0]?.toUpperCase() || "R"}
            </Avatar>
          }
          title={item.name}
          subheader={isOpen ? "Open for orders" : "Currently closed"}
        />

        <div className="relative overflow-hidden">
          <SmartImage
            className="admin-restaurant-card__img"
            src={item.images}
            alt={`${item.name} storefront`}
            aspectRatio="4 / 3"
            rounded="0"
          />
          <Chip
            color={isOpen ? "success" : "warning"}
            size="small"
            label={isOpen ? "Live" : "Paused"}
            sx={{ position: "absolute", right: 12, top: 12, fontWeight: 600 }}
          />
        </div>

        <CardContent>
          <Typography variant="body2" sx={{ color: "var(--text-muted)" }}>
            Manage menu, orders, ingredients, events and settings from a
            focused dashboard.
          </Typography>
        </CardContent>

        <CardActions disableSpacing>
          <div className="flex w-full items-center justify-between gap-2 px-1 pb-1">
            <Tooltip title={`Delete ${item.name}`}>
              <IconButton
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete ${item.name}`}
              >
                <DeleteIcon color="error" />
              </IconButton>
            </Tooltip>

            <Button
              startIcon={<PowerSettingsNewIcon />}
              color={isOpen ? "warning" : "success"}
              onClick={handleUpdateRestaurantStatus}
            >
              {isOpen ? "Close" : "Open"}
            </Button>

            <Button
              startIcon={<DashboardIcon />}
              size="small"
              variant="contained"
              onClick={() => navigate("/admin/restaurant")}
            >
              Dashboard
            </Button>
          </div>
        </CardActions>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDeleteRestaurant}
        title={`Delete ${item.name}?`}
        description="This permanently removes the restaurant, its menu and its event listings."
        confirmLabel="Delete restaurant"
      />
    </>
  );
}
