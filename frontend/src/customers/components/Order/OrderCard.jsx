import React, { memo } from "react";
import { Card } from "@mui/material";
import { SmartImage, StatusChip } from "../../../components/ui";

/**
 * Order history row.
 *
 * `src={order.food.images[0]}` threw for any dish with no images, and the
 * status was a bare colour-coded chip showing the raw SCREAMING_SNAKE value.
 * StatusChip adds an icon and a human-readable label, so status is no longer
 * conveyed by colour alone.
 */
const OrderCard = ({ order, status }) => (
  <Card className="account-order-card">
    <div className="flex min-w-0 items-center gap-4">
      <SmartImage
        className="account-order-card__img"
        src={order.food?.images}
        alt={order.food?.name || "Order item"}
        width={72}
        height={72}
        rounded="10px"
      />
      <div className="min-w-0">
        <p className="account-order-card__name">{order.food?.name}</p>
        <p className="account-order-card__price">₹{order.food?.price}</p>
        {order.quantity > 1 && (
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: 2 }}>
            Quantity: {order.quantity}
          </p>
        )}
      </div>
    </div>

    <div className="account-order-card__status">
      <StatusChip status={status} />
    </div>
  </Card>
);

export default memo(OrderCard);
