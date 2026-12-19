import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  Grid,
  Tooltip,
  IconButton,
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { useDispatch, useSelector } from "react-redux";
import InstagramIcon from "@mui/icons-material/Instagram";
import TwitterIcon from "@mui/icons-material/Twitter";
import StorefrontIcon from "@mui/icons-material/Storefront";

import { updateRestaurantStatus } from "../../State/Customers/Restaurant/restaurant.action";
import {
  ConfirmDialog,
  SectionHeader,
  SkeletonBlock,
  StatusChip,
  useNotify,
} from "../../components/ui";

/** One labelled row. Replaces ~14 copies of the same flex markup. */
const DetailRow = ({ label, children }) => (
  <div className="detail-row">
    <dt className="detail-row__label">{label}</dt>
    <dd className="detail-row__value">{children || "—"}</dd>
  </div>
);

/**
 * Read-only restaurant profile.
 *
 * Fixes:
 *  - ALL FOUR social links pointed at `contactInformation.instagram`, so the
 *    Twitter, LinkedIn and Facebook icons all opened Instagram. The model
 *    only stores `instagram` and `twitter`, so the two fabricated links are
 *    gone and the remaining two point at the right fields. Each is hidden
 *    when its field is empty, rather than rendering `href={undefined}`.
 *  - `usersRestaurant?.address.country` optional-chained the restaurant but
 *    not `address`, throwing while the profile loaded.
 *  - Open/Close fired instantly with no confirmation and no feedback —
 *    closing a restaurant hides it from every customer.
 *  - Copy: "Opning Hours".
 */
const Details = () => {
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const details = useSelector((store) => store.restaurant.usersRestaurant);
  const loading = useSelector((store) => store.restaurant.loading);
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [confirmToggle, setConfirmToggle] = useState(false);
  const isOpen = Boolean(details?.open);

  const handleRestaurantStatus = () => {
    if (!details?.id) return;
    dispatch(updateRestaurantStatus({ restaurantId: details.id, jwt }));
    notify(
      isOpen
        ? "Restaurant closed — customers can no longer order."
        : "Restaurant open — customers can order now.",
      "success"
    );
    setConfirmToggle(false);
  };

  const contact = details?.contactInformation || {};
  const address = details?.address || {};

  if (!details && loading) {
    return (
      <div className="admin-food-page lg:px-20 px-5 py-6">
        <div style={{ display: "grid", gap: 16 }}>
          <SkeletonBlock width="40%" height={44} />
          <SkeletonBlock height={200} />
          <SkeletonBlock height={160} />
        </div>
      </div>
    );
  }

  return (
    <div className="admin-food-page lg:px-20 px-5 py-6">
      <SectionHeader
        icon={<StorefrontIcon />}
        eyebrow="Restaurant profile"
        title={details?.name || "Your restaurant"}
        className="admin-section-heading"
        action={
          <LoadingButton
            onClick={() => setConfirmToggle(true)}
            size="large"
            variant="contained"
            color={isOpen ? "error" : "success"}
            loading={loading}
            sx={{ px: 3, py: 1.2, flexShrink: 0 }}
          >
            {isOpen ? "Close restaurant" : "Open restaurant"}
          </LoadingButton>
        }
      />

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12}>
          <Card>
            <CardHeader title="Restaurant" />
            <CardContent>
              <dl className="detail-list">
                <DetailRow label="Owner">{details?.owner?.fullName}</DetailRow>
                <DetailRow label="Restaurant name">{details?.name}</DetailRow>
                <DetailRow label="Cuisine type">{details?.cuisineType}</DetailRow>
                <DetailRow label="Opening hours">
                  {details?.openingHours}
                </DetailRow>
                <DetailRow label="Status">
                  <StatusChip
                    status={isOpen ? "COMPLETED" : "CANCELLED"}
                    label={isOpen ? "Open" : "Closed"}
                  />
                </DetailRow>
              </dl>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card sx={{ height: "100%" }}>
            <CardHeader title="Address" />
            <CardContent>
              <dl className="detail-list">
                <DetailRow label="Street address">
                  {address.streetAddress}
                </DetailRow>
                <DetailRow label="City">{address.city}</DetailRow>
                <DetailRow label="Postal code">{address.postalCode}</DetailRow>
                <DetailRow label="Country">{address.country}</DetailRow>
              </dl>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={7}>
          <Card sx={{ height: "100%" }}>
            <CardHeader title="Contact" />
            <CardContent>
              <dl className="detail-list">
                <DetailRow label="Email">
                  {contact.email && (
                    <a href={`mailto:${contact.email}`} className="detail-link">
                      {contact.email}
                    </a>
                  )}
                </DetailRow>
                <DetailRow label="Mobile">
                  {contact.mobile && (
                    <a href={`tel:${contact.mobile}`} className="detail-link">
                      +91 {contact.mobile}
                    </a>
                  )}
                </DetailRow>
                <DetailRow label="Social">
                  {contact.instagram || contact.twitter ? (
                    <span className="flex items-center gap-1">
                      {contact.instagram && (
                        <Tooltip title="Instagram">
                          <IconButton
                            component="a"
                            href={contact.instagram}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Open Instagram profile in a new tab"
                          >
                            <InstagramIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                      {contact.twitter && (
                        <Tooltip title="X / Twitter">
                          <IconButton
                            component="a"
                            href={contact.twitter}
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Open X profile in a new tab"
                          >
                            <TwitterIcon />
                          </IconButton>
                        </Tooltip>
                      )}
                    </span>
                  ) : null}
                </DetailRow>
              </dl>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <ConfirmDialog
        open={confirmToggle}
        onClose={() => setConfirmToggle(false)}
        onConfirm={handleRestaurantStatus}
        destructive={isOpen}
        title={isOpen ? "Close your restaurant?" : "Open your restaurant?"}
        description={
          isOpen
            ? "Customers will not be able to place new orders until you reopen."
            : "Customers will be able to browse your menu and place orders."
        }
        confirmLabel={isOpen ? "Close restaurant" : "Open restaurant"}
      />
    </div>
  );
};

export default Details;
