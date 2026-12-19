import React, { memo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Tooltip } from "@mui/material";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocalDiningIcon from "@mui/icons-material/LocalDining";

import { addToFavorites } from "../../../State/Authentication/Action";
import { isPresentInFavorites } from "../../../config/logic";
import { SmartImage, useNotify } from "../../../components/ui";
import { stagger } from "../../../theme/motion";

/**
 * Restaurant card.
 *
 * Changes from the previous version:
 *  - The whole card was a `<div onClick>`, unreachable by keyboard and
 *    impossible to open in a new tab. It is now an <article> with a stretched
 *    link over the name, so it keeps the full-card hit area while being a
 *    real link.
 *  - Removed the hardcoded "4.2" star rating. The restaurant model carries no
 *    rating field, so that number was invented and shown to users as if it
 *    were real. Replaced with cuisine type, which is actual data.
 *  - `.rest-card--closed` existed in CSS but was never applied by the
 *    component, so closed restaurants looked identical to open ones.
 *  - Favouriting while signed out silently did nothing; it now explains why.
 */
const RestaurantCard = ({ data, index = 0 }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { notify } = useNotify();
  const favorites = useSelector((store) => store.auth.favorites);
  const authJwt = useSelector((store) => store.auth.jwt);
  const [favBeat, setFavBeat] = useState(false);

  const jwt = authJwt || localStorage.getItem("jwt");
  const isFav = isPresentInFavorites(favorites, data);
  const isOpen = Boolean(data.open);

  const handleAddToFavorites = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!jwt) {
      notify("Sign in to save your favourite restaurants", "info");
      navigate("/account/login");
      return;
    }
    setFavBeat(true);
    dispatch(addToFavorites({ restaurantId: data.id, jwt }));
    window.setTimeout(() => setFavBeat(false), 500);
  };

  const href = `/restaurant/${data.address?.city}/${data.name}/${data.id}`;

  const handleNavigate = (e) => {
    e.preventDefault();
    if (!isOpen) {
      notify(`${data.name} is currently closed`, "info");
      return;
    }
    navigate(href);
  };

  const description =
    data.description?.length > 42
      ? `${data.description.substring(0, 42)}…`
      : data.description;

  return (
    <article
      className={`rest-card ${isOpen ? "" : "rest-card--closed"}`}
      style={stagger(index)}
    >
      <div className="rest-card__img-wrap">
        <SmartImage
          className="rest-card__img-box"
          src={data.images}
          alt={`${data.name} restaurant`}
          aspectRatio="16 / 10"
          rounded="0"
        />
        <div className="rest-card__gradient" />

        <span
          className={`rest-card__badge ${
            isOpen ? "rest-card__badge--open" : "rest-card__badge--closed"
          }`}
        >
          {isOpen ? "Open now" : "Closed"}
        </span>

        <Tooltip title={isFav ? "Remove from favourites" : "Add to favourites"}>
          <button
            type="button"
            className="rest-card__fav"
            onClick={handleAddToFavorites}
            aria-pressed={isFav}
            aria-label={
              isFav
                ? `Remove ${data.name} from favourites`
                : `Add ${data.name} to favourites`
            }
          >
            {isFav ? (
              <FavoriteIcon
                sx={{ fontSize: "1.1rem", color: "var(--accent)" }}
                className={favBeat ? "anim-pop" : ""}
              />
            ) : (
              <FavoriteBorderIcon
                sx={{ fontSize: "1.1rem" }}
                className={favBeat ? "anim-pop" : ""}
              />
            )}
          </button>
        </Tooltip>
      </div>

      <div className="rest-card__body">
        {/* Stretched link: keeps the whole-card hit area while remaining a
            real, keyboard-focusable, middle-clickable link. */}
        <a className="rest-card__link" href={href} onClick={handleNavigate}>
          <span className="rest-card__name">{data.name}</span>
        </a>

        {description && <p className="rest-card__desc">{description}</p>}

        <div className="rest-card__meta">
          {data.cuisineType && (
            <>
              <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <LocalDiningIcon sx={{ fontSize: "0.85rem" }} />
                {data.cuisineType}
              </span>
              <span className="rest-card__dot" />
            </>
          )}

          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <AccessTimeIcon sx={{ fontSize: "0.85rem" }} />
            {data.openingHours
              ? data.openingHours.split("to")[0]?.trim()
              : "30 min"}
          </span>

          {data.address?.city && (
            <>
              <span className="rest-card__dot" />
              <span>{data.address.city}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
};

/* Memoised: the restaurant grid re-rendered every card on every dispatched
   action because every component selected the whole store. */
export default memo(RestaurantCard);
