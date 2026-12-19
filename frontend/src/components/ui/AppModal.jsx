import React, { useId } from "react";
import { Box, Fade, IconButton, Modal, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

/**
 * Shared modal shell.
 *
 * Replaces an identical `style` object that was copy-pasted into six files
 * with `width: 400` hardcoded, no `maxHeight` and no overflow handling — so
 * on a 360px phone every modal overflowed horizontally, and the event modal
 * (five fields plus two date pickers) overflowed vertically with no way to
 * scroll to the submit button.
 *
 * It also fixes the aria wiring: four modals pointed `aria-labelledby` at
 * `"modal-modal-title"`, an id that was never rendered anywhere.
 */
const AppModal = ({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 440,
  disableClose = false,
}) => {
  const titleId = useId();
  const descId = useId();

  return (
    <Modal
      open={Boolean(open)}
      onClose={disableClose ? undefined : onClose}
      closeAfterTransition
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
    >
      {/* Fade carries the backdrop; the panel itself scales in. MUI's theme
          transition durations are already set to 360ms in / 260ms out. */}
      <Fade in={Boolean(open)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "calc(100vw - 32px)", sm: maxWidth },
            maxHeight: { xs: "calc(100dvh - 32px)", sm: "88dvh" },
            overflowY: "auto",
            overscrollBehavior: "contain",
            outline: "none",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-default)",
            bgcolor: "background.paper",
            boxShadow: "var(--shadow-lg)",
            p: { xs: 2.5, sm: 3.5 },
            animation: "scaleIn var(--dur-modal) var(--ease-out) both",
          }}
        >
          {(title || !disableClose) && (
            <Box
              sx={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: 2,
                mb: title ? 2.5 : 0,
              }}
            >
              <Box>
                {title && (
                  <Typography
                    id={titleId}
                    variant="h5"
                    component="h2"
                    sx={{ fontWeight: 800 }}
                  >
                    {title}
                  </Typography>
                )}
                {description && (
                  <Typography
                    id={descId}
                    variant="body2"
                    sx={{ mt: 0.5, color: "var(--text-muted)" }}
                  >
                    {description}
                  </Typography>
                )}
              </Box>

              {!disableClose && (
                <IconButton
                  onClick={onClose}
                  aria-label="Close dialog"
                  size="small"
                  sx={{ mt: -0.5, mr: -0.5 }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          )}

          {children}
        </Box>
      </Fade>
    </Modal>
  );
};

export default AppModal;
