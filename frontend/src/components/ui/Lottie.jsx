import React, { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { prefersReducedMotion } from "../../theme/motion";

/**
 * Lottie player.
 *
 * WHY NOT `lottie-react`
 * ---------------------
 * The React wrapper imports lottie-web's default build, which ships the SVG,
 * Canvas AND Hybrid renderers plus the expressions engine — a 735 KB chunk,
 * measured. Our animations are hand-authored and use only shape layers,
 * transforms and trim paths, all of which `lottie_light` supports in full.
 * Importing the light build directly halves the chunk and removes a
 * dependency; the wrapper was only saving us the ~20 lines below.
 *
 * Loading strategy, in order:
 *   1. Nothing is imported until the element scrolls into view.
 *   2. The player and the animation JSON are then fetched as separate chunks.
 *   3. Under `prefers-reduced-motion`, neither is ever fetched — a static
 *      icon renders instead.
 */

/* Both dynamic, so neither lands in the main bundle. */
const loadPlayer = () => import("lottie-web/build/player/lottie_light");

const REGISTRY = {
  "empty-cart": {
    load: () => import("../../assets/lottie/empty-cart.json"),
    Fallback: ShoppingBagOutlinedIcon,
    loop: true,
  },
  "order-success": {
    load: () => import("../../assets/lottie/order-success.json"),
    Fallback: CheckCircleOutlineIcon,
    loop: false,
  },
  "error-state": {
    load: () => import("../../assets/lottie/error-state.json"),
    Fallback: ErrorOutlineIcon,
    loop: false,
  },
  "no-results": {
    load: () => import("../../assets/lottie/no-results.json"),
    Fallback: SearchOffIcon,
    loop: true,
  },
  "empty-plate": {
    load: () => import("../../assets/lottie/empty-plate.json"),
    Fallback: RestaurantMenuIcon,
    loop: true,
  },
  "loading-dots": {
    load: () => import("../../assets/lottie/loading-dots.json"),
    Fallback: MoreHorizIcon,
    loop: true,
  },
};

export const LOTTIE_NAMES = Object.keys(REGISTRY);

/**
 * @param {string}  name  Key from REGISTRY.
 * @param {number}  size  Square box size in px.
 * @param {boolean} loop  Overrides the registry default.
 */
const Lottie = ({
  name,
  size = 160,
  width,
  loop,
  className = "",
  "aria-hidden": ariaHidden = true,
  ...rest
}) => {
  const entry = REGISTRY[name];
  const boxRef = useRef(null);
  const mountRef = useRef(null);
  const animRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const reduced = prefersReducedMotion();

  /* Gate on visibility — an off-screen Lottie still burns a rAF callback on
     every frame. 120px of margin starts it just before it is needed. */
  useEffect(() => {
    if (reduced || !entry) return undefined;
    const node = boxRef.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced, entry]);

  useEffect(() => {
    if (!visible || !entry) return undefined;
    let cancelled = false;

    Promise.all([loadPlayer(), entry.load()])
      .then(([playerMod, dataMod]) => {
        const lottie = playerMod.default || playerMod;
        const animationData = dataMod.default || dataMod;
        /* StrictMode double-invokes effects in development; bail if this
           effect was already torn down, or we leak a second animation. */
        if (cancelled || !mountRef.current) return;

        animRef.current = lottie.loadAnimation({
          container: mountRef.current,
          renderer: "svg",
          loop: loop === undefined ? entry.loop : loop,
          autoplay: true,
          animationData,
        });
        setReady(true);
      })
      .catch(() => {
        /* A failed chunk fetch must never break the page — the static icon
           below is already rendered underneath. */
      });

    return () => {
      cancelled = true;
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
      setReady(false);
    };
  }, [visible, entry, loop]);

  if (!entry) return null;

  const { Fallback } = entry;

  return (
    <Box
      ref={boxRef}
      className={className}
      sx={{
        position: "relative",
        width: width || size,
        height: size,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        color: "var(--text-muted)",
      }}
      aria-hidden={ariaHidden}
      {...rest}
    >
      {/* The icon holds the box until the animation is actually playing, so
          there is no layout shift and no empty gap on a slow network. */}
      {!ready && <Fallback sx={{ fontSize: size * 0.5 }} />}

      {!reduced && (
        <div
          ref={mountRef}
          style={{
            position: ready ? "static" : "absolute",
            width: "100%",
            height: "100%",
            opacity: ready ? 1 : 0,
            transition: "opacity var(--dur-base) var(--ease-out)",
          }}
        />
      )}
    </Box>
  );
};

export default Lottie;
