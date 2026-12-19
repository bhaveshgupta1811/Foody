import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { InputAdornment, TextField, IconButton } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

import { topMeels } from "../../../Data/topMeels";
import { PopularCuisines } from "./PopularCuisines";
import SearchDishCard from "./SearchDishCard";
import { searchMenuItem } from "../../../State/Customers/Menu/menu.action";
import { EmptyState, ListSkeleton, SectionHeader } from "../../../components/ui";

import RestaurantMenuIcon from "@mui/icons-material/RestaurantMenu";

const DEBOUNCE_MS = 300;
const MIN_QUERY = 2;

/**
 * Dish search.
 *
 * Previously fired a network request on EVERY keystroke — including the empty
 * string — with no debounce and no minimum length, so typing "pizza" issued
 * five requests whose responses could land out of order. It also had no
 * loading state, no empty state and no label on the input, despite being the
 * app's headline feature.
 */
const Search = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const results = useSelector((store) => store.menu.search);
  const loading = useSelector((store) => store.menu.loading);
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const timerRef = useRef(null);

  const runSearch = useCallback(
    (keyword) => {
      if (keyword.trim().length < MIN_QUERY) return;
      setSubmitted(keyword.trim());
      dispatch(searchMenuItem({ keyword: keyword.trim(), jwt }));
    },
    [dispatch, jwt]
  );

  /* Debounced: one request per pause in typing, not one per character. */
  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (query.trim().length < MIN_QUERY) {
      setSubmitted("");
      return undefined;
    }
    timerRef.current = window.setTimeout(() => runSearch(query), DEBOUNCE_MS);
    return () => window.clearTimeout(timerRef.current);
  }, [query, runSearch]);

  const hasResults = results?.length > 0;
  const isSearching = query.trim().length >= MIN_QUERY;

  const renderResults = () => {
    if (!isSearching) {
      return null;
    }
    if (loading) {
      return <ListSkeleton count={4} height={104} />;
    }
    if (!hasResults && submitted) {
      /* This case rendered literally nothing before — the user typed a query,
         got no matches, and saw a blank area with no explanation. */
      return (
        <EmptyState
          animation="no-results"
          title={`No dishes match "${submitted}"`}
          description="Try a different dish name, or browse the popular cuisines above."
          actionLabel="Browse restaurants"
          onAction={() => navigate("/")}
        />
      );
    }
    return (
      <div style={{ display: "grid", gap: 14 }}>
        {results.map((item, i) => (
          <SearchDishCard key={item.id ?? i} item={item} index={i} />
        ))}
      </div>
    );
  };

  return (
    <div className="account-page px-5 lg:px-[18vw]">
      <SectionHeader
        icon={<SearchIcon />}
        eyebrow="Discover"
        title="Search dishes"
      />

      <div className="py-2">
        <TextField
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          /* The input had no label and no aria-label at all. */
          label="Search for a dish"
          placeholder="Try 'paneer tikka', 'biryani', 'pasta'…"
          type="search"
          autoComplete="off"
          autoFocus
          helperText={
            query.length > 0 && query.trim().length < MIN_QUERY
              ? `Type at least ${MIN_QUERY} characters to search`
              : " "
          }
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "var(--text-muted)" }} />
              </InputAdornment>
            ),
            endAdornment: query ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </div>

      {/* Popular cuisines are hidden once a search is active, so the results
          are not pushed below the fold. */}
      {!isSearching && (
        <section className="mt-2">
          <h2 className="section-heading" style={{ fontSize: "1.25rem" }}>
            Popular cuisines
          </h2>
          <p className="section-subheading" style={{ marginBottom: 18 }}>
            Tap a cuisine to start a search.
          </p>
          <div className="flex flex-wrap gap-2">
            {topMeels.slice(0, 9).map((item, i) => (
              <PopularCuisines
                key={item.title ?? i}
                image={item.image}
                title={item.title}
                onSelect={() => setQuery(item.title)}
              />
            ))}
          </div>
        </section>
      )}

      <div
        className="mt-7"
        /* Announce result counts to screen readers as they change. */
        role="status"
        aria-live="polite"
      >
        {isSearching && !loading && hasResults && (
          <p className="section-subheading" style={{ marginBottom: 16 }}>
            {results.length} {results.length === 1 ? "dish" : "dishes"} found
          </p>
        )}
        {renderResults()}
      </div>

      {!isSearching && (
        <div style={{ opacity: 0.85 }}>
          <EmptyState
            animation={null}
            icon={RestaurantMenuIcon}
            title="What are you craving?"
            description="Search by dish name to see what nearby kitchens are serving."
          />
        </div>
      )}
    </div>
  );
};

export default Search;
