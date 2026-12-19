import React from "react";
import { Backdrop, CircularProgress } from "@mui/material";

/**
 * Full-screen blocking loader.
 *
 * Consolidates an identical <Backdrop><CircularProgress/></Backdrop> block
 * that was copy-pasted into seven files.
 *
 * Prefer a skeleton over this wherever the page shape is known — a backdrop
 * hides the layout and tells the user nothing about what is coming. This is
 * for genuinely blocking waits only (e.g. a submit that must not be
 * interrupted).
 */
const LoadingOverlay = ({ open, label = "Loading" }) => (
  <Backdrop
    sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
    open={Boolean(open)}
    aria-label={label}
    role="status"
  >
    <CircularProgress color="inherit" />
  </Backdrop>
);

export default LoadingOverlay;
