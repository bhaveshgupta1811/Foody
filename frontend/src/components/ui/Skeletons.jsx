import React from "react";
import { TableCell, TableRow } from "@mui/material";

/**
 * Token-driven skeletons.
 *
 * The app previously had exactly one skeleton — six hardcoded grey rectangles
 * on the home page — and nine screens that showed a *false empty state* while
 * loading: Cart flashed "Your Cart Is Empty", Orders flashed "No orders yet",
 * and so on, because `loading` was stored in the reducer and never read.
 *
 * The shimmer sweep is defined in styles/base.css and holds static under
 * prefers-reduced-motion.
 */

export const SkeletonBlock = ({
  width = "100%",
  height = 16,
  radius = "var(--radius-sm)",
  className = "",
  style,
}) => (
  <div
    className={`skeleton ${className}`}
    style={{ width, height, borderRadius: radius, ...style }}
    aria-hidden="true"
  />
);

/** Matches the .rest-card footprint so the grid does not reflow on load. */
export const CardSkeleton = ({ height = 280 }) => (
  <div
    className="skeleton"
    style={{ height, borderRadius: "var(--radius-lg)", width: "100%" }}
    aria-hidden="true"
  />
);

export const CardGridSkeleton = ({ count = 6, height = 280 }) => (
  <div className="rest-grid" role="status" aria-label="Loading restaurants">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} style={{ width: "17rem", flex: "0 0 17rem" }}>
        <CardSkeleton height={height} />
      </div>
    ))}
  </div>
);

/** Mirrors the .menu-card row layout. */
export const MenuItemSkeleton = ({ count = 4 }) => (
  <div
    style={{ display: "flex", flexDirection: "column", gap: 14 }}
    role="status"
    aria-label="Loading menu"
  >
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        style={{
          display: "grid",
          gridTemplateColumns: "112px minmax(0,1fr) 92px",
          gap: 18,
          alignItems: "center",
          padding: 16,
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-md)",
          background: "var(--surface-card)",
        }}
      >
        <SkeletonBlock width={112} height={96} radius="10px" />
        <div style={{ display: "grid", gap: 8 }}>
          <SkeletonBlock width="55%" height={15} />
          <SkeletonBlock width="30%" height={13} />
          <SkeletonBlock width="85%" height={12} />
        </div>
        <SkeletonBlock width={92} height={38} />
      </div>
    ))}
  </div>
);

/** Drop-in <TableBody> content. */
export const TableSkeleton = ({ rows = 5, columns = 5 }) => (
  <>
    {Array.from({ length: rows }).map((_, r) => (
      <TableRow key={r}>
        {Array.from({ length: columns }).map((_, c) => (
          <TableCell key={c}>
            <SkeletonBlock height={14} width={c === 0 ? "40%" : "70%"} />
          </TableCell>
        ))}
      </TableRow>
    ))}
  </>
);

export const ListSkeleton = ({ count = 4, height = 92 }) => (
  <div
    style={{ display: "grid", gap: 14 }}
    role="status"
    aria-label="Loading"
  >
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonBlock key={i} height={height} />
    ))}
  </div>
);

export const StatSkeleton = ({ count = 4 }) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
      gap: 16,
    }}
    role="status"
    aria-label="Loading statistics"
  >
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonBlock key={i} height={110} radius="var(--radius-md)" />
    ))}
  </div>
);

export default SkeletonBlock;
