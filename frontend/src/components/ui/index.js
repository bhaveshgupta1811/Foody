/* Shared UI layer.
 *
 * This directory did not exist before. The app had no primitives at all — no
 * Button wrapper, no Card, no EmptyState, no Spinner — which is why the modal
 * style object appeared 6x, the loading Backdrop 7x, and three near-identical
 * sidebars and four near-identical tables were maintained in parallel. */

export { default as AppModal } from "./AppModal";
export { default as ConfirmDialog } from "./ConfirmDialog";
export { default as EmptyState } from "./EmptyState";
export { default as LoadingOverlay } from "./LoadingOverlay";
export { default as Lottie } from "./Lottie";
export { default as NavItem } from "./NavItem";
export { default as SectionHeader } from "./SectionHeader";
export { default as SmartImage } from "./SmartImage";
export { default as StatusChip } from "./StatusChip";
export { default as SubmitButton } from "./SubmitButton";
export { default as ThemeToggle } from "./ThemeToggle";

export {
  SkeletonBlock,
  CardSkeleton,
  CardGridSkeleton,
  MenuItemSkeleton,
  TableSkeleton,
  ListSkeleton,
  StatSkeleton,
} from "./Skeletons";

export { NotificationProvider, useNotify } from "./NotificationProvider";
