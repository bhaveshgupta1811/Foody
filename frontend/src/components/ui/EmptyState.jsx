import React from "react";
import { Button } from "@mui/material";
import Lottie from "./Lottie";

/**
 * Shared empty state.
 *
 * Replaces seven hand-rolled empty blocks and, more importantly, fills in the
 * eleven lists that previously rendered nothing at all when empty — including
 * the search results page, which is the app's headline feature.
 *
 * Every empty state takes an optional action, because an empty state without
 * a way out is a dead end. The old cart empty state was exactly that: a big
 * crossed-out trolley icon and no link back to the restaurants.
 */
const EmptyState = ({
  animation = "empty-plate",
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  size = 150,
  className = "",
}) => (
  <div className={`account-empty-state ${className}`}>
    {animation ? (
      <Lottie name={animation} size={size} />
    ) : (
      Icon && <Icon sx={{ fontSize: "3.5rem", color: "var(--text-muted)" }} />
    )}

    <h2>{title}</h2>
    {description && <p>{description}</p>}

    {actionLabel && onAction && (
      <Button
        variant="contained"
        color="primary"
        onClick={onAction}
        sx={{ mt: 3, px: 3, py: 1.1 }}
      >
        {actionLabel}
      </Button>
    )}
  </div>
);

export default EmptyState;
