import React from "react";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import { Alert, TextField } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { resetPassword } from "../../../State/Authentication/Action";
import { SubmitButton } from "../../../components/ui";

const validationSchema = Yup.object().shape({
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmedPassword: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Please confirm your password"),
});

const initialValues = { password: "", confirmedPassword: "" };

/**
 * New-password form, reached from the emailed reset link.
 *
 * The fields had placeholders but no labels, and a dead `if (passwords match)
 * {}` block. A missing or malformed token used to submit anyway and fail
 * silently; it is now caught before the user types anything.
 */
function ResetPasswordForm() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const isLoading = useSelector((store) => store.auth.isLoading);

  const token = new URLSearchParams(location.search).get("token");

  const handleSubmit = (values, { setSubmitting }) => {
    dispatch(
      resetPassword({ navigate, data: { password: values.password, token } })
    );
    setSubmitting(false);
  };

  if (!token) {
    return (
      <Alert severity="error">
        This reset link is missing its token. Request a new link from the
        &ldquo;Forgot password&rdquo; screen.
      </Alert>
    );
  }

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
            name="password"
            label="New password"
            type="password"
            variant="outlined"
            margin="normal"
            fullWidth
            autoFocus
            autoComplete="new-password"
            error={Boolean(touched.password && errors.password)}
            helperText={
              (touched.password && errors.password) ||
              "At least 6 characters."
            }
          />
          <Field
            as={TextField}
            name="confirmedPassword"
            label="Confirm new password"
            type="password"
            variant="outlined"
            margin="normal"
            fullWidth
            autoComplete="new-password"
            error={Boolean(touched.confirmedPassword && errors.confirmedPassword)}
            helperText={touched.confirmedPassword && errors.confirmedPassword}
          />

          <SubmitButton
            loading={isLoading}
            loadingText="Updating password…"
            sx={{ mt: 2 }}
          >
            Reset password
          </SubmitButton>
        </Form>
      )}
    </Formik>
  );
}

export default ResetPasswordForm;
