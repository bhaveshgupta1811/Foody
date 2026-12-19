import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";

import RestaurantCard from "../../components/RestarentCard/RestaurantCard";
import { EmptyState, SectionHeader } from "../../../components/ui";

/**
 * Saved restaurants.
 *
 * Favourites arrive with the user profile (GET_USER_SUCCESS sets both
 * auth.user and auth.favorites), so there is nothing to fetch here — the
 * empty `useEffect(() => { /* dispatch() *\/ }, [])` that used to sit in this
 * file did nothing and has been removed rather than filled in.
 */
const Favorite = () => {
  const navigate = useNavigate();
  const favorites = useSelector((store) => store.auth.favorites);

  return (
    <div className="account-page">
      <SectionHeader
        icon={<FavoriteBorderIcon />}
        eyebrow="Saved places"
        title="My favourites"
      />

      {favorites?.length ? (
        <div className="flex flex-wrap justify-center gap-5">
          {favorites.map((item, index) => (
            <div key={item.id} style={{ width: "17rem" }}>
              <RestaurantCard data={item} index={index} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          animation="empty-plate"
          title="No favourites yet"
          description="Tap the heart on any restaurant to save it here for quick access."
          actionLabel="Find restaurants"
          onAction={() => navigate("/")}
        />
      )}
    </div>
  );
};

export default Favorite;
