import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Chip,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  TextField,
  Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";

import { uploadToCloudinary } from "../utils/UploadToCloudnary";
import { createMenuItem } from "../../State/Customers/Menu/menu.action";
import { SubmitButton, useNotify } from "../../components/ui";

const MenuProps = {
  PaperProps: { style: { maxHeight: 48 * 4.5 + 8, width: 250 } },
};

/**
 * Validation schema.
 *
 * This existed before but was NEVER PASSED to `useFormik`, so `formik.errors`
 * was permanently `{}` and no validation ran at all — every field could be
 * submitted empty. Two of its rules also referenced fields that do not exist
 * on this form (`imageUrl` instead of `images`), so simply wiring up the old
 * schema would have blocked every submission on a field with no input.
 */
const validationSchema = Yup.object({
  name: Yup.string().trim().required("Name is required"),
  description: Yup.string().trim().required("Description is required"),
  price: Yup.number()
    .typeError("Price must be a number")
    .required("Price is required")
    .min(1, "Price must be at least ₹1"),
  category: Yup.mixed().required("Food category is required"),
  images: Yup.array().min(1, "Add at least one photo of the dish"),
  vegetarian: Yup.boolean().required(),
  seasonal: Yup.boolean().required(),
});

const initialValues = {
  name: "",
  description: "",
  price: "",
  category: "",
  images: [],
  restaurantId: "",
  vegetarian: true,
  seasonal: false,
  quantity: 0,
  ingredients: [],
};

const AddMenuForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notify } = useNotify();

  const usersRestaurant = useSelector(
    (store) => store.restaurant.usersRestaurant
  );
  const categories = useSelector((store) => store.restaurant.categories);
  const allIngredients = useSelector((store) => store.ingredients.ingredients);
  const menuMessage = useSelector((store) => store.menu.message);
  const menuError = useSelector((store) => store.menu.error);
  const authJwt = useSelector((store) => store.auth.jwt);

  const jwt = authJwt || localStorage.getItem("jwt");
  const [uploadingImage, setUploadingImage] = useState(false);
  const lastMessage = useRef(null);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values, { resetForm }) => {
      if (!usersRestaurant?.id) {
        notify("Your restaurant details are still loading — try again in a moment.", "warning");
        return;
      }
      dispatch(
        createMenuItem({
          menu: { ...values, restaurantId: usersRestaurant.id },
          jwt,
        })
      );
      resetForm();
    },
  });

  /* The Snackbar here rendered `{menu.message || auth.error}` — it read
     auth.error, never menu.error, so a failed menu creation showed an empty
     red alert. Feedback now routes through the app-wide notifier. */
  useEffect(() => {
    const message = menuError || menuMessage;
    if (!message || message === lastMessage.current) return;
    lastMessage.current = message;
    notify(message, menuError ? "error" : "success");
  }, [menuMessage, menuError, notify]);

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const image = await uploadToCloudinary(file);
      if (!image) throw new Error("Upload returned no URL");
      formik.setFieldValue("images", [...formik.values.images, image]);
    } catch (error) {
      /* uploadToCloudinary had no try/catch anywhere in the chain, so a
         failed upload rejected before setUploadingImage(false) ran and the
         spinner span forever. */
      notify("Image upload failed. Please try again.", "error");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleRemoveImage = (index) => {
    const updated = [...formik.values.images];
    updated.splice(index, 1);
    formik.setFieldValue("images", updated);
  };

  const imagesError = formik.touched.images && formik.errors.images;

  return (
    <div className="admin-menu-form-page lg:px-20 px-5 lg:flex justify-center min-h-screen items-center py-6">
      <div className="admin-menu-form-card surface-card">
        <h1 className="admin-menu-form-title">Add a new menu item</h1>
        <p className="section-subheading" style={{ marginBottom: 22 }}>
          Dishes appear on your public menu as soon as they're created.
        </p>

        <form onSubmit={formik.handleSubmit} className="space-y-4" noValidate>
          <Grid container spacing={2}>
            <Grid className="flex flex-wrap gap-4" item xs={12}>
              <input
                type="file"
                accept="image/*"
                id="fileInput"
                style={{ display: "none" }}
                onChange={handleImageChange}
              />

              <label className="relative" htmlFor="fileInput">
                <span className="admin-menu-upload-tile">
                  <AddPhotoAlternateIcon />
                </span>
                {uploadingImage && (
                  <div className="admin-menu-upload-spinner">
                    <CircularProgress size={28} />
                  </div>
                )}
              </label>

              <div className="flex flex-wrap gap-2">
                {formik.values.images.map((image, index) => (
                  <div className="relative" key={image}>
                    <img
                      className="admin-menu-preview"
                      src={image}
                      alt={`Dish ${index + 1}`}
                    />
                    <Tooltip title="Remove photo">
                      <IconButton
                        onClick={() => handleRemoveImage(index)}
                        size="small"
                        aria-label={`Remove dish photo ${index + 1}`}
                        sx={{
                          position: "absolute",
                          top: 2,
                          right: 2,
                          bgcolor: "rgb(0 0 0 / 0.55)",
                          "&:hover": { bgcolor: "rgb(0 0 0 / 0.75)" },
                        }}
                      >
                        <CloseIcon sx={{ fontSize: "1rem", color: "#fff" }} />
                      </IconButton>
                    </Tooltip>
                  </div>
                ))}
              </div>

              {imagesError && (
                <FormHelperText error sx={{ width: "100%" }}>
                  {formik.errors.images}
                </FormHelperText>
              )}
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Name"
                variant="outlined"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.name}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                minRows={2}
                id="description"
                name="description"
                label="Description"
                variant="outlined"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.description}
                error={
                  formik.touched.description &&
                  Boolean(formik.errors.description)
                }
                helperText={
                  formik.touched.description && formik.errors.description
                }
              />
            </Grid>

            {/* These were `xs={6}` with no mobile breakpoint. */}
            <Grid item xs={12} sm={6} lg={4}>
              <TextField
                fullWidth
                id="price"
                name="price"
                label="Price (₹)"
                variant="outlined"
                type="number"
                inputProps={{ min: 0 }}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.price}
                error={formik.touched.price && Boolean(formik.errors.price)}
                helperText={formik.touched.price && formik.errors.price}
              />
            </Grid>

            <Grid item xs={12} sm={6} lg={8}>
              <FormControl
                fullWidth
                variant="outlined"
                error={formik.touched.category && Boolean(formik.errors.category)}
              >
                <InputLabel id="category-label">Food category</InputLabel>
                <Select
                  labelId="category-label"
                  id="category"
                  name="category"
                  label="Food category"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.category}
                >
                  {(categories || []).map((item) => (
                    <MenuItem key={item.id} value={item}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  {(formik.touched.category && formik.errors.category) ||
                    (categories?.length
                      ? " "
                      : "No categories yet — create one under Food category.")}
                </FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="ingredient-multiple-chip-label">
                  Ingredients
                </InputLabel>
                <Select
                  labelId="ingredient-multiple-chip-label"
                  id="ingredient-multiple-chip"
                  multiple
                  name="ingredients"
                  value={formik.values.ingredients}
                  onChange={formik.handleChange}
                  input={
                    <OutlinedInput
                      id="select-multiple-chip"
                      /* Was label="Ingrededients", so the notch was cut to
                         the wrong width. */
                      label="Ingredients"
                    />
                  }
                  renderValue={(selected) => (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value.id} label={value.name} size="small" />
                      ))}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {(allIngredients || []).map((item) => (
                    <MenuItem key={item.id} value={item}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>
                  Customers can toggle these as add-ons.
                </FormHelperText>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth variant="outlined">
                <InputLabel id="vegetarian-label">Vegetarian</InputLabel>
                <Select
                  labelId="vegetarian-label"
                  id="vegetarian"
                  name="vegetarian"
                  label="Vegetarian"
                  onChange={formik.handleChange}
                  value={formik.values.vegetarian}
                >
                  <MenuItem value>Yes</MenuItem>
                  <MenuItem value={false}>No</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth variant="outlined">
                <InputLabel id="seasonal-label">Seasonal</InputLabel>
                <Select
                  labelId="seasonal-label"
                  id="seasonal"
                  name="seasonal"
                  label="Seasonal"
                  onChange={formik.handleChange}
                  value={formik.values.seasonal}
                >
                  <MenuItem value>Yes</MenuItem>
                  <MenuItem value={false}>No</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <div className="flex gap-2 flex-wrap" style={{ marginTop: 8 }}>
            <SubmitButton
              loading={formik.isSubmitting || uploadingImage}
              loadingText="Creating…"
              fullWidth={false}
              sx={{ px: 3 }}
            >
              Create menu item
            </SubmitButton>
            <SubmitButton
              type="button"
              onClick={() => navigate("/admin/restaurant/menu")}
              variant="outlined"
              fullWidth={false}
              sx={{ px: 3 }}
            >
              Back to menu
            </SubmitButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMenuForm;
