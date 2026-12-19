import React, { memo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Button, Card, CardContent, IconButton, Tooltip } from "@mui/material";
import EastIcon from "@mui/icons-material/East";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";

import { addItemToCart } from "../../../State/Customers/Cart/cart.action";
import { SmartImage, useNotify } from "../../../components/ui";
import { stagger } from "../../../theme/motion";

/**
 * Search result row.
 *
 * Fixes:
 *  - `src={item.images[0]}` threw on any dish with no images; SmartImage
 *    takes the array and handles the empty case.
 *  - `alt=""` on a dish photograph — an empty alt declares the image purely
 *    decorative, which is wrong for the primary image of the result.
 *  - Add-to-cart gave no confirmation of any kind and no error feedback.
 */
const SearchDishCard = ({ item, index = 0 }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notify } = useNotify();
  const authJwt = useSelector((store) => store.auth.jwt);
  const [added, setAdded] = useState(false);

  const token = authJwt || localStorage.getItem("jwt");

  const handleAddItemToCart = () => {
    if (!token) {
      notify("Sign in to add items to your cart", "info");
      navigate("/account/login");
      return;
    }
    dispatch(
      addItemToCart({ token, cartItem: { menuItemId: item.id, quantity: 1 } })
    );
    setAdded(true);
    notify(`${item.name} added to cart`, "success");
    window.setTimeout(() => setAdded(false), 1600);
  };

  const restaurant = item.restaurant;
  const canNavigate = Boolean(restaurant?.id && restaurant?.address?.city);

  return (
    <Card className="anim-fade-up stagger lift-hover" style={stagger(index)}>
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <div className="search-dish">
          <SmartImage
            className="search-dish__img"
            src={item.images}
            alt={item.name}
            width={88}
            height={88}
            rounded="var(--radius-md)"
          />

          <div className="search-dish__body">
            {restaurant?.name && (
              <p className="search-dish__restaurant">{restaurant.name}</p>
            )}
            <p className="search-dish__name">{item.name}</p>
            <p className="search-dish__price">₹{item.price}</p>
            {item.description && (
              <p className="search-dish__desc">{item.description}</p>
            )}
          </div>

          <div className="search-dish__actions">
            {canNavigate && (
              <Tooltip title={`View ${restaurant.name}`}>
                <IconButton
                  onClick={() =>
                    navigate(
                      `/restaurant/${restaurant.address.city}/${restaurant.name}/${restaurant.id}`
                    )
                  }
                  aria-label={`View ${restaurant.name}`}
                  size="small"
                >
                  <EastIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Button
              onClick={handleAddItemToCart}
              size="small"
              variant={added ? "contained" : "outlined"}
              color={added ? "success" : "primary"}
              startIcon={
                added ? (
                  <CheckIcon fontSize="small" />
                ) : (
                  <AddShoppingCartIcon fontSize="small" />
                )
              }
              className={added ? "anim-pop" : ""}
            >
              {added ? "Added" : "Add"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default memo(SearchDishCard);
