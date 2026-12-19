import React from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import {
  Button,
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../../../State/Authentication/Action";
import { SubmitButton } from "../../../components/ui";

const initialValues = {
  fullName: "",
  email: "",
  password: "",
  role: "ROLE_CUSTOMER",
};

const validationSchema = Yup.object({
  fullName: Yup.string().trim().required("Full name is required"),
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    /* The message said "at least 8 characters" while the rule enforced 6. */
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  role: Yup.string().required("Account type is required"),
});

/**
 * Registration form.
 *
 * Fixes:
 *  - `helperText` was passed to a <Select>, which does not support it, so the
 *    prop leaked onto the DOM node and React warned about it. The select is
 *    now wrapped in a FormControl with a real InputLabel and FormHelperText.
 *  - Validation errors rendered in grey helper text with no `error` prop.
 *  - Removed the nested <CssBaseline /> and the `console.log` of the user's
 *    submitted credentials, which included their plaintext password.
 */
const RegistrationForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector((store) => store.auth.isLoading);

  const handleSubmit = (values) => {
    dispatch(registerUser({ userData: values, navigate }));
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ errors, touched, values, handleChange }) => (
        <Form>
          <Field
            as={TextField}
            variant="outlined"
            margin="normal"
            fullWidth
            autoFocus
            label="Full name"
            name="fullName"
            id="fullName"
            autoComplete="name"
            error={Boolean(touched.fullName && errors.fullName)}
            helperText={touched.fullName && errors.fullName}
          />
          <Field
            as={TextField}
            variant="outlined"
            margin="normal"
            fullWidth
            label="Email address"
            name="email"
            id="email"
            type="email"
            autoComplete="email"
            error={Boolean(touched.email && errors.email)}
            helperText={touched.email && errors.email}
          />
          <Field
            as={TextField}
            variant="outlined"
            margin="normal"
            fullWidth
            label="Password"
            name="password"
            type="password"
            id="password"
            autoComplete="new-password"
            error={Boolean(touched.password && errors.password)}
            helperText={
              (touched.password && errors.password) ||
              "At least 6 characters."
            }
          />

          <FormControl
            fullWidth
            margin="normal"
            error={Boolean(touched.role && errors.role)}
          >
            <InputLabel id="role-label">Account type</InputLabel>
            <Select
              labelId="role-label"
              id="role"
              name="role"
              label="Account type"
              value={values.role}
              onChange={handleChange}
            >
              <MenuItem value="ROLE_CUSTOMER">
                Customer — order food
              </MenuItem>
              <MenuItem value="ROLE_RESTAURANT_OWNER">
                Restaurant owner — sell food
              </MenuItem>
            </Select>
            <FormHelperText>
              {(touched.role && errors.role) ||
                "Restaurant owners get a dashboard to manage menus and orders."}
            </FormHelperText>
          </FormControl>

          <SubmitButton
            loading={isLoading}
            loadingText="Creating account…"
            sx={{ mt: 2 }}
          >
            Create account
          </SubmitButton>

          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Already have an account?{" "}
            <Button onClick={() => navigate("/account/login")} size="small">
              Sign in
            </Button>
          </Typography>
        </Form>
      )}
    </Formik>
  );
};

export default RegistrationForm;
