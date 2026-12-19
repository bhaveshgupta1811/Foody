import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { Alert, Snackbar, Slide } from "@mui/material";

/**
 * App-wide notification surface.
 *
 * Before this existed, every reducer stored an `error` field and almost
 * nothing rendered it: add-to-cart, quantity update, remove-from-cart,
 * checkout, create/delete restaurant, create event and create category all
 * failed with nothing but `console.log`. A failed checkout was completely
 * invisible to the user.
 *
 * There were also three one-off <Snackbar>s with their own bugs — the auth
 * one was nested *inside* the auth modal, so its success message could never
 * be seen once the modal closed.
 */
const NotificationContext = createContext({
  notify: () => {},
  notifySuccess: () => {},
  notifyError: () => {},
});

const SlideUp = (props) => <Slide {...props} direction="up" />;

export const NotificationProvider = ({ children }) => {
  const [queue, setQueue] = useState([]);
  const current = queue[0];

  const notify = useCallback((message, severity = "info") => {
    if (!message) return;
    setQueue((prev) => {
      /* Redux often dispatches the same failure twice (request + catch).
         Collapse consecutive duplicates so the user sees one toast. */
      if (prev.some((item) => item.message === message)) return prev;
      return [...prev, { message: String(message), severity, key: `${Date.now()}-${prev.length}` }];
    });
  }, []);

  const handleClose = useCallback((_event, reason) => {
    if (reason === "clickaway") return;
    setQueue((prev) => prev.slice(1));
  }, []);

  const value = useMemo(
    () => ({
      notify,
      notifySuccess: (message) => notify(message, "success"),
      notifyError: (message) => notify(message, "error"),
    }),
    [notify]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <Snackbar
        key={current?.key}
        open={Boolean(current)}
        autoHideDuration={current?.severity === "error" ? 6000 : 4000}
        onClose={handleClose}
        TransitionComponent={SlideUp}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        sx={{ zIndex: (theme) => theme.zIndex.snackbar }}
      >
        <Alert
          onClose={handleClose}
          severity={current?.severity || "info"}
          variant="filled"
          /* Errors must be announced immediately; successes can wait for a
             pause in the screen reader's queue. */
          role={current?.severity === "error" ? "alert" : "status"}
          sx={{ width: "100%", maxWidth: 440, boxShadow: "var(--shadow-lg)" }}
        >
          {current?.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
};

export const useNotify = () => useContext(NotificationContext);

export default NotificationProvider;
