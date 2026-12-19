import React, { useState } from "react";
import { TextField } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { createCategoryAction } from "../../State/Customers/Restaurant/restaurant.action";
import { SubmitButton, useNotify } from "../../components/ui";

/**
 * Create a food category.
 *
 * Fixes:
 *  - Read the restaurant id from `useParams()`, but the route is
 *    /admin/restaurant/category with no `:id` segment — so `id` was always
 *    `undefined` and the request posted `restaurant: { id: undefined }`. It
 *    now reads the owner's restaurant from the store.
 *  - Imported `makeStyles` from "@mui/material", which does not exist in MUI
 *    v5 (the import silently resolved to `undefined`).
 *  - Called `handleClose()` immediately after dispatch, so the modal shut
 *    before the user could learn whether it worked.
 *  - Had no validation: an empty category name submitted happily.
 */
const CreateCategory = ({ handleClose }) => {
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [categoryName, setCategoryName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFormSubmit = (event) => {
    event.preventDefault();

    const name = categoryName.trim();
    if (!name) {
      setError("Category name is required");
      return;
    }
    if (!usersRestaurant?.id) {
      notify("Your restaurant details are still loading — try again shortly.", "warning");
      return;
    }

    setSubmitting(true);
    dispatch(
      createCategoryAction({
        reqData: { name, restaurant: { id: usersRestaurant.id } },
        jwt,
      })
    );
    notify(`Category "${name}" created`, "success");
    setCategoryName("");
    setSubmitting(false);
    handleClose();
  };

  return (
    <form className="space-y-5" onSubmit={handleFormSubmit} noValidate>
      <TextField
        label="Category name"
        name="categoryName"
        value={categoryName}
        onChange={(event) => {
          setCategoryName(event.target.value);
          if (error) setError("");
        }}
        error={Boolean(error)}
        helperText={error || "For example: Starters, Main course, Desserts"}
        fullWidth
        autoFocus
      />

      <SubmitButton loading={submitting} loadingText="Creating…">
        Create category
      </SubmitButton>
    </form>
  );
};

export default CreateCategory;
