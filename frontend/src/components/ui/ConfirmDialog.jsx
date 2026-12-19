import React from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";

/**
 * Confirmation prompt for destructive actions.
 *
 * There was no confirmation anywhere in the app: delete restaurant, delete
 * menu item, delete event and all four logout call sites fired the instant
 * they were clicked.
 *
 * Uses <Dialog> rather than the app's <Modal> wrapper because Dialog gives
 * the correct `role="alertdialog"` semantics and initial focus handling for
 * a confirmation specifically.
 */
const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Are you sure?",
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = true,
  loading = false,
}) => (
  <Dialog
    open={Boolean(open)}
    onClose={loading ? undefined : onClose}
    role="alertdialog"
    maxWidth="xs"
    fullWidth
    aria-labelledby="confirm-dialog-title"
    aria-describedby={description ? "confirm-dialog-description" : undefined}
  >
    <DialogTitle id="confirm-dialog-title" sx={{ fontWeight: 800 }}>
      {title}
    </DialogTitle>

    {description && (
      <DialogContent>
        <DialogContentText
          id="confirm-dialog-description"
          sx={{ color: "var(--text-secondary)" }}
        >
          {description}
        </DialogContentText>
      </DialogContent>
    )}

    <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
      <Button onClick={onClose} disabled={loading} color="inherit">
        {cancelLabel}
      </Button>
      <LoadingButton
        onClick={onConfirm}
        loading={loading}
        variant="contained"
        color={destructive ? "error" : "primary"}
        /* The destructive action is NOT autofocused — the safe default is
           for Enter to do nothing until the user picks deliberately. */
      >
        {confirmLabel}
      </LoadingButton>
    </DialogActions>
  </Dialog>
);

export default ConfirmDialog;
