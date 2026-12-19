import React, { useState } from "react";
import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { createIngredient } from "../../State/Admin/Ingredients/Action";
import { SubmitButton, useNotify } from "../../components/ui";

/**
 * Create an ingredient.
 *
 * Fixes:
 *  - Imported `makeStyles` from "@mui/material", which does not exist in MUI
 *    v5, plus four other unused imports and an unused `useParams`.
 *  - Reset the form and closed the modal BEFORE building the request payload.
 *    It happened to work (the closure still held the old state), but it meant
 *    the modal closed before the user learned whether anything succeeded.
 *  - No validation: an ingredient with no name and no category submitted.
 *  - `ingredients.category.map` had no key.
 */
const CreateIngredientForm = ({ handleClose }) => {
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const categories = useSelector((store) => store.ingredients.category);
  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [formData, setFormData] = useState({ name: "", ingredientCategoryId: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const categoryList = categories || [];

  const handleFormSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = "Ingredient name is required";
    if (!formData.ingredientCategoryId) {
      nextErrors.ingredientCategoryId = "Choose a category";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (!usersRestaurant?.id) {
      notify("Your restaurant details are still loading — try again shortly.", "warning");
      return;
    }

    setSubmitting(true);
    dispatch(
      createIngredient({
        jwt,
        data: {
          name: formData.name.trim(),
          ingredientCategoryId: formData.ingredientCategoryId,
          restaurantId: usersRestaurant.id,
        },
      })
    );
    notify(`Ingredient "${formData.name.trim()}" created`, "success");
    setFormData({ name: "", ingredientCategoryId: "" });
    setSubmitting(false);
    handleClose();
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  return (
    <form className="space-y-5" onSubmit={handleFormSubmit} noValidate>
      <TextField
        label="Ingredient name"
        name="name"
        value={formData.name}
        onChange={handleInputChange}
        error={Boolean(errors.name)}
        helperText={errors.name}
        fullWidth
        autoFocus
      />

      <FormControl fullWidth error={Boolean(errors.ingredientCategoryId)}>
        <InputLabel id="ingredient-category-label">Category</InputLabel>
        <Select
          labelId="ingredient-category-label"
          id="ingredientCategoryId"
          name="ingredientCategoryId"
          label="Category"
          value={formData.ingredientCategoryId}
          onChange={handleInputChange}
        >
          {categoryList.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </Select>
        <FormHelperText>
          {errors.ingredientCategoryId ||
            (categoryList.length
              ? " "
              : "Create an ingredient category first.")}
        </FormHelperText>
      </FormControl>

      <SubmitButton
        loading={submitting}
        loadingText="Creating…"
        disabled={!categoryList.length}
      >
        Create ingredient
      </SubmitButton>
    </form>
  );
};

export default CreateIngredientForm;
