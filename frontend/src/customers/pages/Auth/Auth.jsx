import React, { useEffect, useRef } from "react";
import { Button } from "@mui/material";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import RegistrationForm from "../../components/Register/Register";
import LoginForm from "../../components/Login/Login";
import ResetPasswordRequest from "./ResetPaswordRequest";
import ResetPasswordForm from "./ResetPasswordForm";
import { AppModal, useNotify } from "../../../components/ui";

const ROUTES = {
  "/account/login": {
    title: "Welcome back",
    description: "Sign in to order from your favourite kitchens.",
  },
  "/account/register": {
    title: "Create your account",
    description: "It takes about a minute.",
  },
  "/account/reset-password-request": {
    title: "Reset your password",
    description: "We'll email you a link to set a new one.",
  },
  "/account/reset-password": {
    title: "Choose a new password",
    description: "Pick something you haven't used before.",
  },
};

/**
 * Auth modal, driven by the URL pathname.
 *
 * The Snackbar that used to live here was nested INSIDE the modal, so auth
 * success messages could never actually be seen — the modal closes on
 * success, taking the toast with it. Feedback now goes through the app-wide
 * NotificationProvider, which renders outside the modal tree.
 */
const Auth = ({ handleClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { notify } = useNotify();

  const success = useSelector((store) => store.auth.success);
  const error = useSelector((store) => store.auth.error);
  const lastMessage = useRef(null);

  useEffect(() => {
    const message = error || success;
    if (!message || message === lastMessage.current) return;
    lastMessage.current = message;
    notify(message, error ? "error" : "success");
  }, [success, error, notify]);

  const config = ROUTES[location.pathname];
  const isReset =
    location.pathname === "/account/reset-password-request" ||
    location.pathname === "/account/reset-password";

  const renderForm = () => {
    switch (location.pathname) {
      case "/account/register":
        return <RegistrationForm />;
      case "/account/reset-password":
        return <ResetPasswordForm />;
      case "/account/reset-password-request":
        return <ResetPasswordRequest />;
      default:
        return <LoginForm />;
    }
  };

  return (
    <AppModal
      open={Boolean(config)}
      onClose={handleClose}
      title={config?.title}
      description={config?.description}
    >
      {renderForm()}

      <div className="flex justify-center mt-4">
        {isReset ? (
          <Button onClick={() => navigate("/account/login")} size="small">
            Back to sign in
          </Button>
        ) : (
          <Button
            onClick={() => navigate("/account/reset-password-request")}
            size="small"
          >
            {/* Was "Forgot Pasword". */}
            Forgot password?
          </Button>
        )}
      </div>
    </AppModal>
  );
};

export default Auth;
