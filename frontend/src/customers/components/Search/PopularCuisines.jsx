import React from "react";
import { SmartImage } from "../../../components/ui";

/**
 * Cuisine shortcut chip.
 *
 * Was a non-interactive `<div>` showing a truncated label with no tooltip and
 * no way to act on it. It now actually starts a search — the images were
 * purely decorative before.
 */
export const PopularCuisines = ({ image, title, onSelect }) => (
  <button
    type="button"
    onClick={onSelect}
    className="cuisine-chip"
    aria-label={`Search for ${title}`}
    title={title}
  >
    <SmartImage
      src={image}
      alt=""
      width={56}
      height={56}
      rounded="var(--radius-pill)"
    />
    <span className="cuisine-chip__label">{title}</span>
  </button>
);

export default PopularCuisines;
