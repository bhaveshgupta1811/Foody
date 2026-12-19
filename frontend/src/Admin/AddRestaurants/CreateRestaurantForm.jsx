import React, { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import {
  CircularProgress,
  FormHelperText,
  Grid,
  IconButton,
  TextField,
  Tooltip,
} from "@mui/material";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import CloseIcon from "@mui/icons-material/Close";
import StorefrontIcon from "@mui/icons-material/Storefront";

import { createRestaurant } from "../../State/Customers/Restaurant/restaurant.action";
import { uploadToCloudinary } from "../utils/UploadToCloudnary";
import { SectionHeader, SubmitButton, useNotify } from "../../components/ui";

const initialValues = {
  name: "",
  description: "",
  cuisineType: "",
  streetAddress: "",
  city: "",
  stateProvince: "",
  postalCode: "",
  country: "",
  email: "",
  mobile: "",
  twitter: "",
  instagram: "",
  openingHours: "Mon-Sun: 9:00 AM - 9:00 PM",
  images: [],
};

/**
 * Validation schema — NEW. This 13-field form previously had no schema and no
 * `error` prop on any field, so a restaurant could be created with every
 * single field blank.
 */
const validationSchema = Yup.object({
  name: Yup.string().trim().required("Restaurant name is required"),
  description: Yup.string()
    .trim()
    .min(10, "Give customers at least a sentence")
    .required("Description is required"),
  cuisineType: Yup.string().trim().required("Cuisine type is required"),
  streetAddress: Yup.string().trim().required("Street address is required"),
  city: Yup.string().trim().required("City is required"),
  stateProvince: Yup.string().trim().required("State or province is required"),
  postalCode: Yup.string().trim().required("Postal code is required"),
  country: Yup.string().trim().required("Country is required"),
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Contact email is required"),
  mobile: Yup.string()
    .trim()
    .matches(/^[+\d][\d\s-]{6,}$/, "Enter a valid phone number")
    .required("Contact number is required"),
  twitter: Yup.string().url("Enter a full URL, e.g. https://x.com/yourname").nullable(),
  instagram: Yup.string().url("Enter a full URL, e.g. https://instagram.com/yourname").nullable(),
  openingHours: Yup.string().trim().required("Opening hours are required"),
  images: Yup.array().min(1, "Add at least one photo of your restaurant"),
});

/**
 * This form doubles as the restaurant-owner onboarding gate: AdminRouters
 * renders it when a signed-in owner has no restaurant yet.
 */
const CreateRestaurantForm = () => {
  const dispatch = useDispatch();
  const { notify } = useNotify();
  const authJwt = useSelector((store) => store.auth.jwt);
  const token = authJwt || localStorage.getItem("jwt");
  const [uploadingImage, setUploadingImage] = useState(false);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values) => {
      dispatch(
        createRestaurant({
          data: {
            name: values.name,
            description: values.description,
            cuisineType: values.cuisineType,
            address: {
              streetAddress: values.streetAddress,
              city: values.city,
              stateProvince: values.stateProvince,
              postalCode: values.postalCode,
              country: values.country,
            },
            contactInformation: {
              email: values.email,
              mobile: values.mobile,
              twitter: values.twitter,
              instagram: values.instagram,
            },
            openingHours: values.openingHours,
            images: values.images,
          },
          token,
        })
      );
    },
  });

  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const image = await uploadToCloudinary(file);
      if (!image) throw new Error("Upload returned no URL");
      formik.setFieldValue("images", [...formik.values.images, image]);
    } catch (error) {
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

  /* Shared field props — keeps 13 fields consistent without 13 copies. */
  const field = (name, label, extra = {}) => ({
    fullWidth: true,
    id: name,
    name,
    label,
    variant: "outlined",
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    value: formik.values[name],
    error: formik.touched[name] && Boolean(formik.errors[name]),
    helperText: formik.touched[name] && formik.errors[name],
    ...extra,
  });

  return (
    <div className="admin-menu-form-page py-8 px-5 lg:flex items-start justify-center min-h-screen">
      <div className="admin-menu-form-card surface-card" style={{ maxWidth: "56rem" }}>
        <SectionHeader
          icon={<StorefrontIcon />}
          eyebrow="Set up"
          title="Add your restaurant"
          className="account-page-header"
        />
        <p className="section-subheading" style={{ marginBottom: 22 }}>
          This is what customers will see. You can edit it later under Details.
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
                      alt={`Restaurant ${index + 1}`}
                    />
                    <Tooltip title="Remove photo">
                      <IconButton
                        onClick={() => handleRemoveImage(index)}
                        size="small"
                        aria-label={`Remove restaurant photo ${index + 1}`}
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

              {formik.touched.images && formik.errors.images && (
                <FormHelperText error sx={{ width: "100%" }}>
                  {formik.errors.images}
                </FormHelperText>
              )}
            </Grid>

            <Grid item xs={12}>
              <TextField {...field("name", "Restaurant name")} />
            </Grid>
            <Grid item xs={12}>
              <TextField
                {...field("description", "Description", {
                  multiline: true,
                  minRows: 2,
                })}
              />
            </Grid>

            {/* Every field below was `xs={4}` or `xs={6}` with no mobile
                breakpoint, so a three-up address row stayed three-up on a
                360px phone. */}
            <Grid item xs={12} sm={6}>
              <TextField {...field("cuisineType", "Cuisine type")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField {...field("openingHours", "Opening hours")} />
            </Grid>

            <Grid item xs={12}>
              <TextField {...field("streetAddress", "Street address")} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField {...field("city", "City")} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField {...field("stateProvince", "State / province")} />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField {...field("postalCode", "Postal code")} />
            </Grid>
            <Grid item xs={12}>
              <TextField {...field("country", "Country")} />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField {...field("email", "Contact email", { type: "email" })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField {...field("mobile", "Contact number")} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...field("twitter", "X / Twitter URL", {
                  placeholder: "https://x.com/yourname",
                })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                {...field("instagram", "Instagram URL", {
                  placeholder: "https://instagram.com/yourname",
                })}
              />
            </Grid>
          </Grid>

          <SubmitButton
            loading={formik.isSubmitting || uploadingImage}
            loadingText="Creating restaurant…"
            fullWidth={false}
            sx={{ px: 3, mt: 1 }}
          >
            Create restaurant
          </SubmitButton>
        </form>
      </div>
    </div>
  );
};

export default CreateRestaurantForm;
