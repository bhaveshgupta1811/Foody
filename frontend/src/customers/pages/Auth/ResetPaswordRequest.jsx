import React from "react";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { TextField } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { resetPasswordRequest } from "../../../State/Authentication/Action";
import { SubmitButton } from "../../../components/ui";

const initialValues = { email: "" };

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
});

/**
 * Forgot-password request.
 *
 * The full-screen Backdrop that used to cover the whole viewport while this
 * tiny form submitted is replaced by a pending state on the button itself.
 * Also drops an unused `navigate` and a nested <CssBaseline />.
 */
const ResetPasswordRequest = () => {
  const dispatch = useDispatch();
  const isLoading = useSelector((store) => store.auth.isLoading);

  const handleSubmit = (values) => {
    dispatch(resetPasswordRequest(values.email));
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
            helperText={
              (touched.email && errors.email) ||
              "We'll send a reset link to this address."
            }
          />

          <SubmitButton
            loading={isLoading}
            loadingText="Sending link…"
            sx={{ mt: 2 }}
          >
            Send reset link
          </SubmitButton>
        </Form>
      )}
    </Formik>
  );
};

export default ResetPasswordRequest;
