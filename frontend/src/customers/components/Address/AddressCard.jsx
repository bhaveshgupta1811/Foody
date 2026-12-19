import React from "react";
import { Card } from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import HomeIcon from "@mui/icons-material/Home";
import { stagger } from "../../../theme/motion";

/**
 * Saved address tile.
 *
 * The heading was hardcoded to "Home" for every address and the text colours
 * were hardcoded for dark mode (`text-gray-500` / `text-white`). The select
 * button also gave no indication that an order was being placed.
 */
const AddressCard = ({
  handleSelectAddress,
  item,
  showButton,
  loading = false,
  index = 0,
}) => {
  const lines = [item.streetAddress, item.city, item.state, item.postalCode]
    .filter(Boolean)
    .join(", ");

  return (
    <Card
      className="address-card anim-fade-up stagger lift-hover"
      style={stagger(index)}
    >
      <div className="address-card__icon">
        <HomeIcon fontSize="small" />
      </div>

      <div className="address-card__body">
        <h3 className="address-card__title">
          {item.city || "Delivery address"}
        </h3>
        <p className="address-card__lines">
          {lines}
          {item.country ? `, ${item.country}` : ""}
        </p>

        {showButton && (
          <LoadingButton
            onClick={() => handleSelectAddress(item)}
            variant="outlined"
            fullWidth
            loading={loading}
            sx={{ mt: 2 }}
            aria-label={`Deliver this order to ${lines}`}
          >
            Deliver here
          </LoadingButton>
        )}
      </div>
    </Card>
  );
};

export default AddressCard;
