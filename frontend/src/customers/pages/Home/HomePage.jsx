import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Button } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";

import "./HomePage.css";
import MultipleItemsCarousel from "../../components/MultiItemCarousel/MultiItemCarousel";
import RestaurantCard from "../../components/RestarentCard/RestaurantCard";
import { CardGridSkeleton, EmptyState } from "../../../components/ui";

const HomePage = () => {
  const navigate = useNavigate();
  const user = useSelector((store) => store.auth.user);
  const restaurants = useSelector((store) => store.restaurant.restaurants);
  const loading = useSelector((store) => store.restaurant.loading);
  const jwt = useSelector((store) => store.auth.jwt) || localStorage.getItem("jwt");

  /* The duplicate `getAllRestaurantsAction` dispatch that used to live here
     is gone — App.js already fetches on session hydration, and Restaurant.jsx
     fetched a third time for its "related" strip. */

  /* Scroll reveal. Observes a live NodeList each time the list changes. */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("section-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    const nodes = document.querySelectorAll(".observe-section");
    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [restaurants]);

  const hasRestaurants = restaurants?.length > 0;

  /* The backend guards /api/** with `.authenticated()`, so restaurants cannot
     be fetched while signed out. Previously this branch rendered skeletons
     forever; now it states the requirement and offers the way forward. */
  const renderRestaurants = () => {
    if (!jwt && !user) {
      return (
        <EmptyState
          animation={null}
          icon={LockOutlinedIcon}
          title="Sign in to browse restaurants"
          description="Restaurant listings are personalised to your account, so you'll need to sign in to see what's available near you."
          actionLabel="Sign in or create an account"
          onAction={() => navigate("/account/login")}
        />
      );
    }

    if (loading || (!hasRestaurants && !loading && restaurants === undefined)) {
      return <CardGridSkeleton count={6} />;
    }

    if (!hasRestaurants) {
      /* A genuinely empty list is no longer indistinguishable from loading. */
      return (
        <EmptyState
          animation="no-results"
          title="No restaurants available yet"
          description="There are no restaurants listed right now. Check back shortly — new kitchens are added regularly."
        />
      );
    }

    return (
      <div className="rest-grid">
        {restaurants.map((item, i) => (
          <div key={item.id} style={{ width: "17rem", flex: "0 0 17rem" }}>
            <RestaurantCard data={item} index={i} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="homepage">
      {/* ═══════════ HERO ═══════════ */}
      <section className="banner">
        <div className="banner__media" aria-hidden="true" />
        <div className="banner__overlay" />
        <div className="banner__fade" />

        <div className="banner__content">
          {/* Was a <p> styled to look like a heading, leaving the page with
              no h1 and screen readers with no outline. */}
          <h1 className="banner__title">Foody</h1>
          <p className="banner__subtitle">
            Taste the convenience — food, fast &amp; delivered.
          </p>

          <button
            type="button"
            className="banner__search"
            onClick={() => navigate("/search")}
            aria-label="Search for dishes and restaurants"
          >
            <SearchIcon sx={{ fontSize: "1.2rem" }} />
            <span>Search for dishes, restaurants…</span>
          </button>
        </div>
      </section>

      {/* ═══════════ TOP MEALS ═══════════ */}
      <section className="page-gutter py-10 observe-section section-init">
        <h2 className="section-heading">Top meals</h2>
        <p className="section-subheading">
          The dishes people order again and again.
        </p>
        <MultipleItemsCarousel />
      </section>

      {/* ═══════════ RESTAURANTS ═══════════ */}
      <section className="page-gutter pb-16 observe-section section-init">
        <div className="section-head">
          <div>
            <h2 className="section-heading">Restaurants near you</h2>
            <p className="section-subheading">
              Handpicked kitchens delivering in your area.
            </p>
          </div>
          {hasRestaurants && (
            <Button
              variant="outlined"
              startIcon={<StorefrontOutlinedIcon />}
              onClick={() => navigate("/search")}
              sx={{ flexShrink: 0 }}
            >
              Browse dishes
            </Button>
          )}
        </div>

        {renderRestaurants()}
      </section>
    </div>
  );
};

export default HomePage;
