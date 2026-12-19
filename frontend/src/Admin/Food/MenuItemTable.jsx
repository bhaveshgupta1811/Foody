import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardHeader,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import FastfoodIcon from "@mui/icons-material/Fastfood";

import {
  deleteFoodAction,
  getMenuItemsByRestaurantId,
  updateMenuItemsAvailability,
} from "../../State/Customers/Menu/menu.action";
import { categorizedIngredients } from "../../customers/util/CategorizeIngredients";
import {
  ConfirmDialog,
  EmptyState,
  TableSkeleton,
  useNotify,
} from "../../components/ui";

/**
 * Menu item table.
 *
 * Fixes:
 *  - No empty state (bare header row) and no loading state other than a
 *    full-screen Backdrop.
 *  - Deleting a dish fired instantly with no confirmation.
 *  - `src={item.images[0]}` threw on any dish with no images.
 *  - Availability toggling and deletion gave no feedback at all.
 *  - `categorizedIngredients(item?.ingredients)` was called twice per
 *    category, per row, on every render.
 */
const MenuItemTable = ({ isDashboard, name }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const menuItems = useSelector((store) => store.menu.menuItems);
  const loading = useSelector((store) => store.menu.loading);
  const ingredientsUpdate = useSelector((store) => store.ingredients.update);
  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);

  const jwt = authJwt || localStorage.getItem("jwt");
  const restaurantId = usersRestaurant?.id;
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (!restaurantId) return;
    dispatch(
      getMenuItemsByRestaurantId({
        restaurantId,
        jwt,
        seasonal: false,
        vegetarian: false,
        nonveg: false,
        foodCategory: "",
      })
    );
  }, [dispatch, restaurantId, jwt, ingredientsUpdate]);

  const items = useMemo(() => menuItems || [], [menuItems]);

  const handleFoodAvailability = (item) => {
    dispatch(updateMenuItemsAvailability({ foodId: item.id, jwt }));
    notify(
      `${item.name} marked as ${item.available ? "out of stock" : "in stock"}`,
      "success"
    );
  };

  const handleDeleteFood = () => {
    if (!pendingDelete) return;
    dispatch(deleteFoodAction({ foodId: pendingDelete.id, jwt }));
    notify(`${pendingDelete.name} deleted`, "info");
    setPendingDelete(null);
  };

  const columnCount = isDashboard ? 4 : 6;

  const renderBody = () => {
    if (loading && !items.length) {
      return <TableSkeleton rows={isDashboard ? 4 : 6} columns={columnCount} />;
    }

    if (!items.length) {
      return (
        <TableRow>
          <TableCell colSpan={columnCount} sx={{ border: 0, p: 0 }}>
            <EmptyState
              animation="empty-plate"
              size={120}
              title="No menu items yet"
              description="Add your first dish so customers have something to order."
              actionLabel="Add menu item"
              onAction={() => navigate("/admin/restaurant/add-menu")}
            />
          </TableCell>
        </TableRow>
      );
    }

    return items.map((item) => {
      const groups = categorizedIngredients(item?.ingredients || []);
      return (
        <TableRow hover key={item.id}>
          <TableCell>
            <Avatar
              className="admin-food-thumb"
              alt={item.name}
              src={item.images?.[0]}
              variant="rounded"
            >
              <FastfoodIcon fontSize="small" />
            </Avatar>
          </TableCell>

          <TableCell>
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
                {item.name}
              </Typography>
              {item.foodCategory?.name && (
                <Typography variant="caption" sx={{ color: "var(--text-muted)" }}>
                  {item.foodCategory.name}
                </Typography>
              )}
            </Box>
          </TableCell>

          {!isDashboard && (
            <TableCell className="admin-table-col--wide">
              {Object.keys(groups).map((category) => (
                <div key={category}>
                  <p className="admin-ingredient-category-label">{category}</p>
                  <div>
                    {groups[category].map((ingredient) => (
                      <span
                        key={ingredient.id ?? ingredient.name}
                        className="admin-ingredient-pill"
                      >
                        {ingredient.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </TableCell>
          )}

          <TableCell sx={{ textAlign: "center" }}>₹{item.price}</TableCell>

          <TableCell sx={{ textAlign: "center" }}>
            <Tooltip
              title={
                item.available
                  ? "Mark as out of stock"
                  : "Mark as in stock"
              }
            >
              <Button
                color={item.available ? "success" : "error"}
                variant={item.available ? "outlined" : "contained"}
                size="small"
                onClick={() => handleFoodAvailability(item)}
                aria-label={`${item.name} is ${
                  item.available ? "in stock" : "out of stock"
                }. Toggle availability.`}
              >
                {item.available ? "In stock" : "Out of stock"}
              </Button>
            </Tooltip>
          </TableCell>

          {!isDashboard && (
            <TableCell sx={{ textAlign: "center" }}>
              <Tooltip title={`Delete ${item.name}`}>
                <IconButton
                  onClick={() => setPendingDelete(item)}
                  aria-label={`Delete ${item.name}`}
                >
                  <DeleteIcon color="error" />
                </IconButton>
              </Tooltip>
            </TableCell>
          )}
        </TableRow>
      );
    });
  };

  return (
    <Box width="100%">
      <Card className="admin-food-card mt-1">
        <CardHeader
          title={name}
          avatar={<FastfoodIcon sx={{ color: "var(--accent-text)" }} />}
          subheader={items.length ? `${items.length} total` : undefined}
          sx={{ pt: 2, alignItems: "center" }}
          action={
            <Tooltip title="Add a menu item">
              <IconButton
                onClick={() => navigate("/admin/restaurant/add-menu")}
                aria-label="Add a menu item"
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          }
        />
        <TableContainer className="table-scroll">
          <Table
            className="admin-food-table"
            aria-label={name || "Menu items"}
            sx={{ minWidth: isDashboard ? 460 : 760 }}
          >
            <TableHead>
              <TableRow>
                <TableCell>Image</TableCell>
                <TableCell>Title</TableCell>
                {!isDashboard && (
                  <TableCell className="admin-table-col--wide">
                    Ingredients
                  </TableCell>
                )}
                <TableCell sx={{ textAlign: "center" }}>Price</TableCell>
                <TableCell sx={{ textAlign: "center" }}>Availability</TableCell>
                {!isDashboard && (
                  <TableCell sx={{ textAlign: "center" }}>Delete</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>{renderBody()}</TableBody>
          </Table>
        </TableContainer>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleDeleteFood}
        title={`Delete ${pendingDelete?.name}?`}
        description="This removes the dish from your menu. Customers will no longer be able to order it."
        confirmLabel="Delete"
      />
    </Box>
  );
};

export default MenuItemTable;
