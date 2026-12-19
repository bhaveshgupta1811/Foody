import React from "react";
import LoadingButton from "@mui/lab/LoadingButton";

/**
 * Form submit button with a real pending state.
 *
 * Across all eleven forms in this app there were ZERO disabled submits and
 * ZERO submit spinners — every button stayed instantly re-clickable while its
 * request was in flight, which is a duplicate-order and duplicate-menu-item
 * risk on the checkout and add-menu paths specifically.
 *
 * `@mui/lab` was already a dependency and `LoadingButton` had never been used.
 */
const SubmitButton = ({
  loading = false,
  children,
  loadingText,
  fullWidth = true,
  ...rest
}) => (
  <LoadingButton
    type="submit"
    variant="contained"
    color="primary"
    fullWidth={fullWidth}
    loading={loading}
    /* Disabling on `loading` is what LoadingButton already does; the explicit
       aria-busy is for screen readers, which otherwise get no signal. */
    aria-busy={loading}
    sx={{ py: 1.25, fontWeight: 700, ...(rest.sx || {}) }}
    {...rest}
  >
    {loading && loadingText ? loadingText : children}
  </LoadingButton>
);

export default SubmitButton;
