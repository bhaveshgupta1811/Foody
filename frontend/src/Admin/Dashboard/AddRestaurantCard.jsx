import React from "react";
import { Card } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useNavigate } from "react-router-dom";

/* Was a clickable <Card> with no keyboard access and pink-hardcoded tints. */
const AddRestaurantCard = () => {
  const navigate = useNavigate();

  return (
    <Card
      component="button"
      type="button"
      onClick={() => navigate("/admin/restaurant/add-restaurant")}
      className="dashboard-stat admin-add-restaurant-card"
      sx={{
        width: 345,
        maxWidth: "100%",
        minHeight: "26rem",
        m: "0.25rem",
        px: 3,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        textAlign: "center",
        font: "inherit",
        color: "inherit",
      }}
    >
      <div className="flex flex-col items-center">
        <div className="admin-add-restaurant-card__icon">
          <AddIcon sx={{ fontSize: "3.5rem" }} />
        </div>
        <h2 style={{ marginTop: 20, fontSize: "1.25rem", fontWeight: 700 }}>
          Add a new restaurant
        </h2>
        <p
          style={{
            marginTop: 8,
            color: "var(--text-muted)",
            fontSize: "0.88rem",
          }}
        >
          Create your kitchen profile and start accepting orders.
        </p>
      </div>
    </Card>
  );
};

export default AddRestaurantCard;
