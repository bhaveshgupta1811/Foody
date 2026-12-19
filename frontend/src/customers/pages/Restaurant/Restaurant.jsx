import React, { useEffect, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";
import TuneIcon from "@mui/icons-material/Tune";

import MenuItemCard from "../../components/MenuItem/MenuItemCard";
import RestaurantCard from "../../components/RestarentCard/RestaurantCard";
import {
  getRestaurantById,
  getRestaurantsCategory,
} from "../../../State/Customers/Restaurant/restaurant.action";
import { getMenuItemsByRestaurantId } from "../../../State/Customers/Menu/menu.action";
import {
  EmptyState,
  MenuItemSkeleton,
  SkeletonBlock,
  SmartImage,
} from "../../../components/ui";

const FOOD_TYPES = [
  { label: "All items", value: "all" },
  { label: "Vegetarian", value: "vegetarian" },
  { label: "Non-vegetarian", value: "non_vegetarian" },
  { label: "Seasonal", value: "seasonal" },
];

const FALLBACK_HERO =
  "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1600&dpr=1";

/**
 * Restaurant detail page.
 *
 * This was the heaviest file in the app for inline styling — 27 separate
 * `style={{}}` objects, all of them hardcoding colours that only worked in
 * dark mode. They are now token-driven classes.
 *
 * Other fixes:
 *  - The hardcoded "4.2" star rating is gone; the model has no rating field,
 *    so that number was fabricated.
 *  - The fallback hero loaded a full-resolution Pexels image with no sizing
 *    parameters. Now requests a 1600px variant.
 *  - A full-screen Backdrop covered the page while the hero, title and info
 *    pills rendered `undefined` underneath it. Replaced with skeletons that
 *    match the real layout.
 *  - Dropped the third duplicate `getAllRestaurantsAction` dispatch; the
 *    related strip reads the list App.js already fetched.
 */
const Restaurant = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  const details = useSelector((store) => store.restaurant.restaurant);
  const allRestaurants = useSelector((store) => store.restaurant.restaurants);
  const categories = useSelector((store) => store.restaurant.categories);
  const restaurantLoading = useSelector((store) => store.restaurant.loading);
  const menuItems = useSelector((store) => store.menu.menuItems);
  const menuLoading = useSelector((store) => store.menu.loading);
  const authJwt = useSelector((store) => store.auth.jwt);

  const jwt = authJwt || localStorage.getItem("jwt");

  const searchParams = new URLSearchParams(decodeURIComponent(location.search));
  const foodType = searchParams.get("food_type");
  const foodCategory = searchParams.get("food_category");

  useEffect(() => {
    dispatch(getRestaurantById({ jwt, restaurantId: id }));
    dispatch(getRestaurantsCategory({ restaurantId: id, jwt }));
  }, [dispatch, jwt, id]);

  useEffect(() => {
    dispatch(
      getMenuItemsByRestaurantId({
        jwt,
        restaurantId: id,
        seasonal: foodType === "seasonal",
        vegetarian: foodType === "vegetarian",
        nonveg: foodType === "non_vegetarian",
        foodCategory: foodCategory || "",
      })
    );
  }, [dispatch, jwt, id, foodType, foodCategory]);

  const setParam = (key, value) => {
    const sp = new URLSearchParams(location.search);
    if (value === "all") {
      sp.delete(key);
      if (key === "food_type") sp.delete("food_category");
    } else {
      sp.set(key, value);
    }
    navigate({ search: sp.toString() ? `?${sp.toString()}` : "" });
  };

  const relatedRestaurants = useMemo(() => {
    const city = details?.address?.city;
    return (allRestaurants || [])
      .filter((r) => r.id !== Number(id) && (!city || r.address?.city === city))
      .slice(0, 8);
  }, [allRestaurants, details?.address?.city, id]);

  const isOpen = Boolean(details?.open);
  const heroImg = details?.images?.[0] || FALLBACK_HERO;
  const hasFilter = Boolean(foodType || foodCategory);

  const renderMenu = () => {
    if (menuLoading) return <MenuItemSkeleton count={5} />;

    if (!menuItems?.length) {
      return hasFilter ? (
        <EmptyState
          animation="no-results"
          title="No dishes match this filter"
          description="Nothing on this menu fits the filters you've selected. Try clearing them to see the full menu."
          actionLabel="Clear filters"
          onAction={() => navigate({ search: "" })}
        />
      ) : (
        <EmptyState
          animation="empty-plate"
          title="This menu is empty"
          description="This restaurant hasn't published any dishes yet. Try another kitchen nearby."
          actionLabel="Browse restaurants"
          onAction={() => navigate("/")}
        />
      );
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {menuItems.map((item, i) => (
          <MenuItemCard key={item.id} item={item} index={i} />
        ))}
      </div>
    );
  };

  return (
    <>
      {/* ═══════════ HERO ═══════════ */}
      <div className="rest-hero">
        <SmartImage
          className="rest-hero__img-box"
          src={heroImg}
          alt={details?.name ? `${details.name} storefront` : ""}
          rounded="0"
        />
        <div className="rest-hero__overlay" />

        <div className="rest-hero__content">
          <nav aria-label="Breadcrumb" className="rest-hero__crumbs">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="rest-crumb"
            >
              Home
            </button>
            {details?.address?.city && (
              <>
                <span aria-hidden="true" className="rest-crumb__sep">
                  ›
                </span>
                <span>{details.address.city}</span>
              </>
            )}
            <span aria-hidden="true" className="rest-crumb__sep">
              ›
            </span>
            <span className="rest-crumb--current">Order online</span>
          </nav>

          {restaurantLoading && !details ? (
            <div style={{ display: "grid", gap: 10, maxWidth: 540 }}>
              <SkeletonBlock width="60%" height={38} />
              <SkeletonBlock width="85%" height={16} />
            </div>
          ) : (
            <>
              <h1 className="rest-hero__title">{details?.name}</h1>
              {details?.description && (
                <p className="rest-hero__desc">{details.description}</p>
              )}
            </>
          )}
        </div>
      </div>

      {/* ═══════════ INFO BAR ═══════════ */}
      <div className="rest-info-bar">
        <span className="rest-info-pill">
          <RestaurantMenuIcon sx={{ fontSize: "0.85rem" }} />
          {categories?.length || 0} categories
        </span>
        <span className="rest-info-pill">
          <AccessTimeIcon sx={{ fontSize: "0.85rem" }} />
          {details?.openingHours || "Check timings"}
        </span>
        {details?.address?.city && (
          <span className="rest-info-pill">
            <LocationOnIcon sx={{ fontSize: "0.85rem" }} />
            {details.address.streetAddress
              ? `${details.address.streetAddress}, ${details.address.city}`
              : details.address.city}
          </span>
        )}
        <span
          className={`rest-info-pill ${
            isOpen ? "rest-info-pill--open" : "rest-info-pill--closed"
          }`}
        >
          {isOpen ? "Open now" : "Closed"}
        </span>
      </div>

      {/* ═══════════ BODY ═══════════ */}
      <div className="restaurant-menu-shell lg:flex gap-8 relative">
        <aside
          className="restaurant-menu-sidebar lg:sticky top-24 self-start"
          aria-label="Menu filters"
        >
          <div style={{ marginBottom: 16 }}>
            <p className="restaurant-menu-filter-label">
              <TuneIcon sx={{ fontSize: "0.95rem", mr: 0.5 }} />
              Food type
            </p>
            <div className="restaurant-menu-filter-group">
              {FOOD_TYPES.map((ft) => {
                const active = (foodType || "all") === ft.value;
                return (
                  <button
                    key={ft.value}
                    type="button"
                    className={`rest-filter-btn ${active ? "active" : ""}`}
                    aria-pressed={active}
                    onClick={() => setParam("food_type", ft.value)}
                  >
                    {ft.label}
                  </button>
                );
              })}
            </div>
          </div>

          {categories?.length > 0 && (
            <div>
              <p className="restaurant-menu-filter-label">Category</p>
              <div className="restaurant-menu-filter-group">
                <button
                  type="button"
                  className={`rest-filter-btn ${
                    !foodCategory ? "active" : ""
                  }`}
                  aria-pressed={!foodCategory}
                  onClick={() => setParam("food_category", "all")}
                >
                  All
                </button>
                {categories.map((cat) => {
                  const active = foodCategory === cat.name;
                  return (
                    <button
                      key={cat.id ?? cat.name}
                      type="button"
                      className={`rest-filter-btn ${active ? "active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setParam("food_category", cat.name)}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        <div className="restaurant-menu-list">
          <div className="restaurant-menu-heading">
            <div>
              <p className="restaurant-menu-eyebrow">Order online</p>
              <h2>Recommended dishes</h2>
            </div>
            <span>
              {menuLoading ? "Loading…" : `${menuItems?.length || 0} items`}
            </span>
          </div>

          {renderMenu()}
        </div>
      </div>

      {/* ═══════════ RELATED ═══════════ */}
      {relatedRestaurants.length > 0 && (
        <section className="rest-related">
          <h2 className="section-heading" style={{ marginBottom: 20 }}>
            More restaurants near you
          </h2>
          <div className="related-strip">
            {relatedRestaurants.map((r, i) => (
              <RestaurantCard key={r.id} data={r} index={i} />
            ))}
          </div>
        </section>
      )}
    </>
  );
};

export default Restaurant;
