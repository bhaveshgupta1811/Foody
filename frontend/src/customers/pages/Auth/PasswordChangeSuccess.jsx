import React from "react";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import LoginIcon from "@mui/icons-material/Login";

import { Lottie } from "../../../components/ui";

/**
 * Password reset confirmation.
 *
 * This screen was unreachable: the `resetPassword` thunk navigates to
 * /password-change-success (hyphens) while the route was declared as
 * /password_change_success (underscores), so every successful reset landed on
 * the 404 page instead. CustomerRoutes now matches both spellings.
 */
const PasswordChangeSuccess = () => {
  const navigate = useNavigate();

  return (
    <div
      className="payment-success-page px-5 flex items-center justify-center"
      style={{ minHeight: "80dvh" }}
    >
      <div className="payment-success-card w-full sm:w-[26rem] flex flex-col items-center text-center">
        <Lottie name="order-success" size={140} loop={false} />

        <h1 className="pt-3 pb-2 text-2xl font-semibold">Password updated</h1>
        <p style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
          Your password has been changed. Sign in with your new password to
          continue.
        </p>

        <Button
          onClick={() => navigate("/account/login")}
          fullWidth
          variant="contained"
          startIcon={<LoginIcon />}
          sx={{ mt: 3, py: 1.2 }}
        >
          Go to sign in
        </Button>
      </div>
    </div>
  );
};

export default PasswordChangeSuccess;
