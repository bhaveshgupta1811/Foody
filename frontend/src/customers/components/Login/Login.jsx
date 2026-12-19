import React from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { Button, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../../State/Authentication/Action";
import { SubmitButton } from "../../../components/ui";

const initialValues = { email: "", password: "" };

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
  password: Yup.string().required("Password is required"),
});

/**
 * Sign-in form.
 *
 * Fixes:
 *  - `helperText={<ErrorMessage name="email" />}` rendered validation errors
 *    in the default grey helper-text colour with no `error` prop, so a failed
 *    validation looked like a hint rather than a problem.
 *  - Removed a nested <CssBaseline /> (the app already mounts one at the
 *    root) and the unused `createTheme` / `ThemeProvider` / `Container`
 *    imports.
 *  - The submit button had no pending state, so it stayed clickable during
 *    the request.
 */
const LoginForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isLoading = useSelector((store) => store.auth.isLoading);

  const handleSubmit = (values) => {
    dispatch(loginUser({ data: values, navigate }));
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ errors, touched }) => (
        <Form>
          <Field
            as={TextField}
            variant="outlined"
            margin="normal"
            fullWidth
            autoFocus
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
            autoComplete="current-password"
            error={Boolean(touched.password && errors.password)}
            helperText={touched.password && errors.password}
          />

          <SubmitButton
            loading={isLoading}
            loadingText="Signing in…"
            sx={{ mt: 2 }}
          >
            Sign in
          </SubmitButton>

          <Typography variant="body2" align="center" sx={{ mt: 2 }}>
            Don&apos;t have an account?{" "}
            <Button onClick={() => navigate("/account/register")} size="small">
              Create one
            </Button>
          </Typography>
        </Form>
      )}
    </Formik>
  );
};

export default LoginForm;
