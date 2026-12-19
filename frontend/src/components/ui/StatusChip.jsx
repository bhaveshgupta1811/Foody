import React from "react";
import { Chip } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import RestaurantOutlinedIcon from "@mui/icons-material/RestaurantOutlined";

/**
 * Order/entity status chip.
 *
 * Status was previously conveyed by background colour alone, which fails for
 * colour-blind users and disappears entirely in greyscale. Each status now
 * carries a distinct icon as well as a distinct colour.
 */
const STATUS_MAP = {
  PENDING: { label: "Pending", className: "status-warning", Icon: HourglassEmptyIcon },
  COMPLETED: { label: "Completed", className: "status-success", Icon: CheckCircleOutlineIcon },
  DELIVERED: { label: "Delivered", className: "status-success", Icon: CheckCircleOutlineIcon },
  OUT_FOR_DELIVERY: { label: "Out for delivery", className: "status-info", Icon: LocalShippingOutlinedIcon },
  CANCELLED: { label: "Cancelled", className: "status-danger", Icon: CancelOutlinedIcon },
  PREPARING: { label: "Preparing", className: "status-info", Icon: RestaurantOutlinedIcon },
};

/** Prettify an unexpected status rather than rendering raw SCREAMING_SNAKE. */
const humanise = (value) =>
  String(value)
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/^\w/, (ch) => ch.toUpperCase());

const StatusChip = ({ status, size = "small", className = "", ...rest }) => {
  if (!status) return null;
  const key = String(status).toUpperCase();
  const entry = STATUS_MAP[key];
  const Icon = entry?.Icon;

  return (
    <Chip
      size={size}
      label={entry?.label || humanise(status)}
      icon={Icon ? <Icon sx={{ fontSize: "0.95rem" }} /> : undefined}
      className={`${entry?.className || "status-info"} ${className}`}
      sx={{
        "& .MuiChip-icon": { color: "inherit", ml: 0.75 },
        ...(rest.sx || {}),
      }}
      {...rest}
    />
  );
};

export default StatusChip;
