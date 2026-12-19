import React, { useState } from "react";
import { Avatar, Button, Chip, Divider } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import LogoutIcon from "@mui/icons-material/Logout";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";

import { logout } from "../../../State/Authentication/Action";
import { ConfirmDialog, SkeletonBlock } from "../../../components/ui";

const ROLE_LABELS = {
  ROLE_CUSTOMER: "Customer",
  ROLE_RESTAURANT_OWNER: "Restaurant owner",
  ROLE_ADMIN: "Administrator",
};

const UserProfile = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((store) => store.auth.user);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    setConfirmLogout(false);
    navigate("/");
  };

  return (
    <div className="account-page min-h-[70dvh] flex flex-col justify-center items-center text-center">
      <div className="account-profile-card flex flex-col items-center justify-center">
        {user ? (
          <>
            <Avatar
              sx={{
                width: 96,
                height: 96,
                fontSize: "2.4rem",
                bgcolor: "var(--accent)",
                color: "var(--accent-contrast)",
              }}
            >
              {user.fullName?.[0]?.toUpperCase()}
            </Avatar>

            <h1 className="pt-5 pb-1 text-2xl font-semibold">
              {user.fullName}
            </h1>

            {user.role && (
              <Chip
                size="small"
                label={ROLE_LABELS[user.role] || user.role}
                className="status-info"
                sx={{ mb: 2 }}
              />
            )}

            <p
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                color: "var(--text-muted)",
                fontSize: "0.9rem",
              }}
            >
              <MailOutlineIcon sx={{ fontSize: "1rem" }} />
              {user.email}
            </p>

            <Divider flexItem sx={{ my: 3 }} />

            <div className="flex flex-col gap-2 w-full">
              <Button
                onClick={() => navigate("/my-profile/orders")}
                variant="contained"
                startIcon={<ReceiptLongOutlinedIcon />}
                fullWidth
              >
                View my orders
              </Button>
              <Button
                onClick={() => setConfirmLogout(true)}
                variant="outlined"
                color="error"
                startIcon={<LogoutIcon />}
                fullWidth
              >
                Log out
              </Button>
            </div>
          </>
        ) : (
          /* Rendered "undefined" under a blank avatar before the profile
             request resolved. */
          <div style={{ display: "grid", gap: 14, placeItems: "center" }}>
            <SkeletonBlock width={96} height={96} radius="50%" />
            <SkeletonBlock width={180} height={22} />
            <SkeletonBlock width={220} height={14} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleLogout}
        title="Log out of Foody?"
        description="You will need to sign in again to see your orders and cart."
        confirmLabel="Log out"
      />
    </div>
  );
};

export default UserProfile;
