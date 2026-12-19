import React, { memo, useState } from "react";
import { Chip, IconButton, Tooltip } from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useDispatch, useSelector } from "react-redux";

import {
  removeCartItem,
  updateCartItem,
} from "../../../State/Customers/Cart/cart.action";
import { ConfirmDialog, SmartImage, useNotify } from "../../../components/ui";

/**
 * Cart line item with a quantity stepper.
 *
 * Fixes:
 *  - `src={item.food.images[0]}` threw for any dish with no images.
 *  - Decrementing from 1 silently deleted the line with no confirmation and
 *    no undo; it now asks first.
 *  - The quantity buttons had no accessible names (icon-only IconButtons).
 */
const CartItemCard = ({ item }) => {
  const dispatch = useDispatch();
  const { notify } = useNotify();
  const authJwt = useSelector((store) => store.auth.jwt);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const jwt = authJwt || localStorage.getItem("jwt");
  const name = item.food?.name || "Item";

  const handleRemoveCartItem = () => {
    dispatch(removeCartItem({ cartItemId: item.id, jwt }));
    notify(`${name} removed from cart`, "info");
    setConfirmRemove(false);
  };

  const handleUpdateCartItem = (value) => {
    if (value === -1 && item.quantity === 1) {
      setConfirmRemove(true);
      return;
    }
    dispatch(
      updateCartItem({
        data: { cartItemId: item.id, quantity: item.quantity + value },
        jwt,
      })
    );
  };

  return (
    <>
      <div className="cart-item-card">
        <div className="cart-item-card__main">
          <SmartImage
            className="cart-item-card__img"
            src={item.food?.images}
            alt={name}
            width={76}
            height={76}
            rounded="10px"
          />

          <div className="cart-item-card__body">
            <div style={{ minWidth: 0 }}>
              <p className="cart-item-card__name">{name}</p>
              <p className="cart-item-card__price">₹{item.totalPrice}</p>
            </div>

            <div className="cart-item-card__stepper">
              <Tooltip title={item.quantity === 1 ? "Remove item" : "Decrease quantity"}>
                <IconButton
                  onClick={() => handleUpdateCartItem(-1)}
                  color="primary"
                  size="small"
                  aria-label={
                    item.quantity === 1
                      ? `Remove ${name} from cart`
                      : `Decrease quantity of ${name}`
                  }
                >
                  {item.quantity === 1 ? (
                    <DeleteOutlineIcon fontSize="small" />
                  ) : (
                    <RemoveCircleOutlineIcon fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>

              {/* Announced so screen-reader users hear the new quantity. */}
              <span aria-live="polite" aria-label={`Quantity: ${item.quantity}`}>
                {item.quantity}
              </span>

              <Tooltip title="Increase quantity">
                <IconButton
                  onClick={() => handleUpdateCartItem(1)}
                  color="primary"
                  size="small"
                  aria-label={`Increase quantity of ${name}`}
                >
                  <AddCircleOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </div>
          </div>
        </div>

        {item.ingredients?.length > 0 && (
          <div className="cart-item-card__ingredients">
            {item.ingredients.map((ingredient) => (
              <Chip
                key={ingredient}
                label={ingredient}
                size="small"
                variant="outlined"
              />
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmRemove}
        onClose={() => setConfirmRemove(false)}
        onConfirm={handleRemoveCartItem}
        title={`Remove ${name}?`}
        description="This will remove the item from your cart."
        confirmLabel="Remove"
      />
    </>
  );
};

export default memo(CartItemCard);
