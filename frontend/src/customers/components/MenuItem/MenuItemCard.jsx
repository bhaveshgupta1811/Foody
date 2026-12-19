import React, { memo, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import AddShoppingCartIcon from "@mui/icons-material/AddShoppingCart";
import CheckIcon from "@mui/icons-material/Check";

import { addItemToCart } from "../../../State/Customers/Cart/cart.action";
import { categorizedIngredients } from "../../util/CategorizeIngredients";
import { SmartImage, useNotify } from "../../../components/ui";
import { stagger } from "../../../theme/motion";

/**
 * Menu item row with an expandable add-on panel.
 *
 * Accessibility fixes:
 *  - The add-on options were `<label onClick>` with NO <input>, no `htmlFor`,
 *    no `role="checkbox"` and no `aria-checked`. They were unreachable by
 *    keyboard and announced as plain text. They are now real checkboxes.
 *  - The expand row was a `<div onClick>`; it is now a <button> with
 *    `aria-expanded` / `aria-controls`.
 *  - Veg/non-veg was communicated by colour alone, with a `title` attribute
 *    as the only fallback. It now has a distinct shape (circle vs triangle)
 *    plus a visually-hidden text label.
 *
 * Add-to-cart gets the one Playful confirmation in the motion system:
 * ~220ms with overshoot, which is the skill's "celebration" register.
 */
const MenuItemCard = ({ item, index = 0 }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notify } = useNotify();
  const authJwt = useSelector((store) => store.auth.jwt);

  const [open, setOpen] = useState(false);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [added, setAdded] = useState(false);
  const panelId = useId();

  const token = authJwt || localStorage.getItem("jwt");
  const ingredientGroups = categorizedIngredients(item?.ingredients || []);
  const hasIngredients = Object.keys(ingredientGroups).length > 0;
  const isVeg = Boolean(item?.vegetarian);

  const toggleIngredient = (name) =>
    setSelectedIngredients((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );

  const handleAddToCart = (event) => {
    event?.preventDefault();
    event?.stopPropagation();

    if (!token) {
      notify("Sign in to add items to your cart", "info");
      navigate("/account/login");
      return;
    }

    dispatch(
      addItemToCart({
        token,
        cartItem: {
          menuItemId: item.id,
          quantity: 1,
          ingredients: selectedIngredients,
        },
      })
    );

    setAdded(true);
    notify(`${item.name} added to cart`, "success");
    window.setTimeout(() => setAdded(false), 1600);
    setOpen(false);
    setSelectedIngredients([]);
  };

  const addButtonLabel = () => {
    if (!item.available) return "Unavailable";
    if (added) return "Added";
    return "Add";
  };

  const rowContent = (
    <>
      <div className="menu-card__media">
            <SmartImage
              className="menu-card__img-box"
              src={item.images}
              alt={item.name}
              rounded="10px"
            />
            {item.seasonal && (
              <span className="menu-card__ribbon">Seasonal</span>
            )}
          </div>

          <div className="menu-card__info">
            <div className="menu-card__topline">
              <span className={isVeg ? "veg-dot" : "nonveg-dot"} aria-hidden="true" />
              <span className="sr-only">
                {isVeg ? "Vegetarian" : "Non-vegetarian"}
              </span>
              {!item.available && (
                <span className="menu-card__stock menu-card__stock--out">
                  Out of stock
                </span>
              )}
            </div>

            <p className="menu-card__name">{item.name}</p>
            <p className="menu-card__price">₹{item.price}</p>
            {item.description && (
              <p className="menu-card__desc">{item.description}</p>
            )}

            {hasIngredients && (
              <p className="menu-card__customizable">
                Customisable
                <KeyboardArrowDownIcon
                  className="menu-card__chevron"
                  sx={{ fontSize: "1rem" }}
                />
              </p>
            )}
          </div>

          {!hasIngredients && (
            <button
              type="button"
              className={`menu-card__add-btn ${added ? "is-added" : ""}`}
              onClick={handleAddToCart}
              disabled={!item.available}
              aria-label={
                item.available ? `Add ${item.name} to cart` : `${item.name} is unavailable`
              }
            >
              {item.available &&
                (added ? (
                  <CheckIcon sx={{ fontSize: "1rem" }} />
                ) : (
                  <AddShoppingCartIcon sx={{ fontSize: "1rem" }} />
                ))}
              {addButtonLabel()}
            </button>
          )}
    </>
  );

  return (
    <div
      className={`menu-card ${open ? "menu-card--open" : ""}`}
      style={stagger(index, 45)}
    >
      {/* The row is only a <button> when it actually toggles the add-on panel.
          Without add-ons it stays a plain div, so the nested Add button is
          not a button-inside-a-button. */}
      {hasIngredients ? (
        <button
          type="button"
          className="menu-card__row"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
        >
          {rowContent}
        </button>
      ) : (
        <div className="menu-card__row menu-card__row--static">{rowContent}</div>
      )}

      {hasIngredients && open && (
        <div className="menu-card__ingredients-panel" id={panelId}>
          <form onSubmit={handleAddToCart}>
            <div className="menu-card__panel-head">
              <div>
                <p className="menu-card__panel-title">Choose add-ons</p>
                <p className="menu-card__panel-subtitle" aria-live="polite">
                  {selectedIngredients.length} selected
                </p>
              </div>
              <button
                className="menu-card__clear-btn"
                type="button"
                onClick={() => setSelectedIngredients([])}
                disabled={selectedIngredients.length === 0}
              >
                Clear
              </button>
            </div>

            <div className="menu-card__ingredient-grid">
              {Object.keys(ingredientGroups).map((category) => (
                <fieldset key={category} className="menu-card__ingredient-group">
                  <legend className="menu-card__ingredient-category">
                    {category}
                  </legend>
                  {ingredientGroups[category].map((ingredient) => {
                    const checked = selectedIngredients.includes(ingredient.name);
                    /* `inStoke` is the backend's spelling. */
                    const inStock = Boolean(ingredient.inStoke);
                    return (
                      <label
                        key={ingredient.name}
                        className={`menu-card__ingredient-option ${
                          checked ? "is-selected" : ""
                        } ${inStock ? "" : "is-disabled"}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!inStock}
                          onChange={() => toggleIngredient(ingredient.name)}
                        />
                        <span>{ingredient.name}</span>
                        {!inStock && (
                          <span className="sr-only">(out of stock)</span>
                        )}
                      </label>
                    );
                  })}
                </fieldset>
              ))}
            </div>

            <div className="menu-card__panel-actions">
              <button
                className={`menu-card__add-btn ${added ? "is-added" : ""}`}
                type="submit"
                disabled={!item.available}
              >
                {item.available ? "Add to cart" : "Unavailable"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default memo(MenuItemCard);
