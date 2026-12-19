import React, { useState } from "react";
import { TextField } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { createIngredientCategory } from "../../State/Admin/Ingredients/Action";
import { SubmitButton, useNotify } from "../../components/ui";

/**
 * Create an ingredient category.
 *
 * Same class of fixes as CreateIngredientForm: dropped the non-existent
 * `makeStyles` import from "@mui/material", removed five unused imports and
 * an unused `useParams`, added validation, and guarded against dispatching
 * before `usersRestaurant` has loaded (which previously threw on
 * `restaurant.usersRestaurant.id`).
 */
const CreateIngredientCategoryForm = ({ handleClose }) => {
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleFormSubmit = (event) => {
    event.preventDefault();

    const trimmed = name.trim();
    if (!trimmed) {
      setError("Category name is required");
      return;
    }
    if (!usersRestaurant?.id) {
      notify("Your restaurant details are still loading — try again shortly.", "warning");
      return;
    }

    setSubmitting(true);
    dispatch(
      createIngredientCategory({
        data: { name: trimmed, restaurantId: usersRestaurant.id },
        jwt,
      })
    );
    notify(`Category "${trimmed}" created`, "success");
    setName("");
    setSubmitting(false);
    handleClose();
  };

  return (
    <form className="space-y-5" onSubmit={handleFormSubmit} noValidate>
      <TextField
        label="Category name"
        name="name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          if (error) setError("");
        }}
        error={Boolean(error)}
        helperText={error || "For example: Cheese, Sauces, Toppings"}
        fullWidth
        autoFocus
      />

      <SubmitButton loading={submitting} loadingText="Creating…">
        Create category
      </SubmitButton>
    </form>
  );
};

export default CreateIngredientCategoryForm;
