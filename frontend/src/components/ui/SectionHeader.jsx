import React from "react";

/**
 * Page/section heading with an eyebrow and icon tile.
 *
 * Consolidates the `.account-page-header` / `.admin-section-heading` markup
 * that was repeated across the account and admin pages, and fixes the heading
 * hierarchy — several pages used styled `<p>` elements where a real heading
 * belonged, which left screen-reader users with no document outline.
 */
const SectionHeader = ({
  icon,
  eyebrow,
  title,
  action,
  as: Heading = "h1",
  className = "account-page-header",
}) => (
  <header className={className}>
    {icon && <div className="account-page-header__icon">{icon}</div>}

    <div style={{ flex: 1, minWidth: 0 }}>
      {eyebrow && <p className="account-page-eyebrow">{eyebrow}</p>}
      <Heading>{title}</Heading>
    </div>

    {action}
  </header>
);

export default SectionHeader;
