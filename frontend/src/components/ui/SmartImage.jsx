import React, { useState } from "react";
import ImageNotSupportedOutlinedIcon from "@mui/icons-material/ImageNotSupportedOutlined";

/**
 * Image with lazy loading, a reserved aspect box and a real fallback.
 *
 * Every image in this app was a raw <img> pointing at a remote Cloudinary or
 * Pexels URL with no `loading`, no dimensions (so every one of them caused
 * layout shift) and no error handling. Several call sites also crashed
 * outright on a dish with no images, because they indexed `images[0]` without
 * guarding the array:
 *
 *   CartItemCard  -> item.food.images[0]
 *   OrderCard     -> order.food.images[0]
 *   SearchDishCard-> item.images[0]
 *   OrderTable    -> orderItem.food?.images[0]   (the ?. is on the wrong link)
 *
 * Passing the array through `src` handles all of them in one place.
 *
 * @param {string|string[]} src  A URL, or the raw images array.
 */
const SmartImage = ({
  src,
  alt = "",
  className = "",
  aspectRatio,
  width,
  height,
  rounded = "var(--radius-sm)",
  objectFit = "cover",
  style,
  ...rest
}) => {
  const resolved = Array.isArray(src) ? src[0] : src;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const boxStyle = {
    position: "relative",
    overflow: "hidden",
    borderRadius: rounded,
    background: "var(--surface-veil)",
    width: width || "100%",
    ...(height ? { height } : {}),
    ...(aspectRatio && !height ? { aspectRatio } : {}),
    ...style,
  };

  if (!resolved || failed) {
    return (
      <div
        className={className}
        style={{ ...boxStyle, display: "grid", placeItems: "center" }}
        role="img"
        aria-label={alt || "No image available"}
      >
        <ImageNotSupportedOutlinedIcon
          sx={{ fontSize: "1.6rem", color: "var(--text-disabled)" }}
        />
      </div>
    );
  }

  return (
    <div className={className} style={boxStyle}>
      <img
        src={resolved}
        alt={alt}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={{
          width: "100%",
          height: "100%",
          objectFit,
          display: "block",
          /* Fade in on decode rather than popping in. Opacity alone is fine
             here — this is a load transition, not a state change. */
          opacity: loaded ? 1 : 0,
          transition: "opacity var(--dur-base) var(--ease-out)",
        }}
        {...rest}
      />
    </div>
  );
};

export default SmartImage;
