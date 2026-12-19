import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Button,
  Card,
  CardHeader,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import CategoryIcon from "@mui/icons-material/Category";

import CreateIngredientCategoryForm from "./CreateIngredientCategory";
import CreateIngredientForm from "./CreateIngredientForm";
import { updateStockOfIngredient } from "../../State/Admin/Ingredients/Action";
import {
  AppModal,
  EmptyState,

  useNotify,
} from "../../components/ui";

/**
 * Ingredient and ingredient-category management.
 *
 * Fixes:
 *  - Neither table had a loading or empty state.
 *  - The ingredients table was wrapped in `h-[88vh] overflow-y-scroll`, which
 *    forced a nested scrollbar even with three rows in it.
 *  - Both modals pointed `aria-labelledby` at "modal-modal-title", an id that
 *    was never rendered.
 *  - `item.category.name` threw for an ingredient with no category.
 *  - Toggling stock gave no feedback.
 */
const Ingredients = () => {
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const ingredients = useSelector((store) => store.ingredients.ingredients);
  const categories = useSelector((store) => store.ingredients.category);
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [openIngredientCategory, setOpenIngredientCategory] = useState(false);
  const [openIngredient, setOpenIngredient] = useState(false);

  const ingredientList = ingredients || [];
  const categoryList = categories || [];

  const handleUpdateStock = (item) => {
    /* The backend route is literally /stoke — keeping the typo'd action name
       so the API contract is untouched. */
    dispatch(updateStockOfIngredient({ id: item.id, jwt }));
    notify(
      `${item.name} marked as ${item.inStoke ? "out of stock" : "in stock"}`,
      "success"
    );
  };

  return (
    <div className="admin-ingredients-page p-4">
      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          <Card className="admin-ingredient-card mt-1">
            <CardHeader
              title="Ingredients"
              avatar={<FastfoodIcon sx={{ color: "var(--accent-text)" }} />}
              subheader={
                ingredientList.length ? `${ingredientList.length} total` : undefined
              }
              sx={{ pt: 2, alignItems: "center" }}
              action={
                <Tooltip title="Add an ingredient">
                  <IconButton
                    onClick={() => setOpenIngredient(true)}
                    aria-label="Add an ingredient"
                  >
                    <AddIcon />
                  </IconButton>
                </Tooltip>
              }
            />
            <TableContainer className="table-scroll">
              <Table
                className="admin-ingredients-table"
                aria-label="Ingredients"
                sx={{ minWidth: 520 }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>Id</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Availability</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!ingredientList.length ? (
                    <TableRow>
                      <TableCell colSpan={4} sx={{ border: 0, p: 0 }}>
                        <EmptyState
                          animation="empty-plate"
                          size={120}
                          title="No ingredients yet"
                          description="Add ingredients so customers can customise their dishes with add-ons."
                          actionLabel="Add an ingredient"
                          onAction={() => setOpenIngredient(true)}
                        />
                      </TableCell>
                    </TableRow>
                  ) : (
                    ingredientList.map((item) => (
                      <TableRow hover key={item.id}>
                        <TableCell>
                          <span className="admin-order-id">#{item?.id}</span>
                        </TableCell>
                        <TableCell>
                          <span className="admin-ingredient-name">
                            <span className="admin-ingredient-dot" />
                            {item.name}
                          </span>
                        </TableCell>
                        <TableCell>{item.category?.name || "—"}</TableCell>
                        <TableCell>
                          <Tooltip
                            title={
                              item.inStoke
                                ? "Mark as out of stock"
                                : "Mark as in stock"
                            }
                          >
                            <Button
                              onClick={() => handleUpdateStock(item)}
                              color={item.inStoke ? "success" : "warning"}
                              variant={item.inStoke ? "outlined" : "contained"}
                              size="small"
                              aria-label={`${item.name} is ${
                                item.inStoke ? "in stock" : "out of stock"
                              }. Toggle availability.`}
                            >
                              {item.inStoke ? "In stock" : "Out of stock"}
                            </Button>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Card className="admin-ingredient-card mt-1">
            <CardHeader
              title="Ingredient categories"
              avatar={<CategoryIcon sx={{ color: "var(--accent-text)" }} />}
              sx={{ pt: 2, alignItems: "center" }}
              action={
                <Tooltip title="Add a category">
                  <IconButton
                    onClick={() => setOpenIngredientCategory(true)}
                    aria-label="Add an ingredient category"
                  >
                    <AddIcon />
                  </IconButton>
                </Tooltip>
              }
            />
            <TableContainer className="table-scroll">
              <Table aria-label="Ingredient categories">
                <TableHead>
                  <TableRow>
                    <TableCell>Id</TableCell>
                    <TableCell>Name</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!categoryList.length ? (
                    <TableRow>
                      <TableCell colSpan={2} sx={{ border: 0, p: 0 }}>
                        <EmptyState
                          animation={null}
                          icon={CategoryIcon}
                          title="No categories"
                          description="Create one before adding ingredients."
                          actionLabel="Add a category"
                          onAction={() => setOpenIngredientCategory(true)}
                        />
                      </TableCell>
                    </TableRow>
                  ) : (
                    categoryList.map((item) => (
                      <TableRow hover key={item.id}>
                        <TableCell>
                          <span className="admin-order-id">#{item?.id}</span>
                        </TableCell>
                        <TableCell>{item.name}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </Grid>
      </Grid>

      <AppModal
        open={openIngredient}
        onClose={() => setOpenIngredient(false)}
        title="Add an ingredient"
        description="Ingredients become optional add-ons on your menu items."
      >
        <CreateIngredientForm handleClose={() => setOpenIngredient(false)} />
      </AppModal>

      <AppModal
        open={openIngredientCategory}
        onClose={() => setOpenIngredientCategory(false)}
        title="Add an ingredient category"
        description="Categories group add-ons together on the customer menu."
      >
        <CreateIngredientCategoryForm
          handleClose={() => setOpenIngredientCategory(false)}
        />
      </AppModal>
    </div>
  );
};

export default Ingredients;
