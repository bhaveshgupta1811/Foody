import React, { useState } from "react";
import {
  Card,
  CardActions,
  CardContent,
  Tooltip,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EventIcon from "@mui/icons-material/Event";
import IconButton from "@mui/material/IconButton";
import { useDispatch, useSelector } from "react-redux";

import { deleteEventAction } from "../../State/Customers/Restaurant/restaurant.action";
import { ConfirmDialog, SmartImage, useNotify } from "../../components/ui";

/**
 * Event card, shared by the admin Events page and the customer Events page.
 *
 * Fixes:
 *  - `deleteEventAction(item.id)` passed a bare id to a thunk that
 *    destructures `({ eventId, jwt })`, so every delete hit
 *    `DELETE api/admin/events/undefined` with no Authorization header.
 *  - Deletion fired instantly with no confirmation.
 *  - `<CardMedia image={...} title="green iguana" />` rendered the photo as a
 *    CSS background, so it had no alt text at all — and carried leftover
 *    placeholder copy from the MUI docs.
 *  - The hover transition was declared INSIDE `&:hover`, so it eased in but
 *    snapped back out.
 *  - `item.restaurant.name` threw when the event had no restaurant attached.
 */
const EventCard = ({ item, isCustomer }) => {
  const dispatch = useDispatch();
  const { notify } = useNotify();
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleDeleteEvent = () => {
    dispatch(deleteEventAction({ eventId: item.id, jwt }));
    notify(`Event "${item.name}" deleted`, "info");
    setConfirmDelete(false);
  };

  return (
    <>
      <Card className="event-card lift-hover" sx={{ width: 345, maxWidth: "100%" }}>
        <div className="event-card__media">
          <SmartImage
            src={item.image}
            alt={item.name ? `${item.name} event` : "Restaurant event"}
            aspectRatio="4 / 3"
            rounded="0"
          />
        </div>

        <CardContent>
          {item.restaurant?.name && (
            <Typography
              variant="overline"
              sx={{ color: "var(--accent-text)", display: "block" }}
            >
              {item.restaurant.name}
            </Typography>
          )}

          <Typography gutterBottom variant="h6" component="h3">
            {item.name}
          </Typography>

          <div className="event-card__meta">
            {item.location && (
              <p>
                <LocationOnIcon sx={{ fontSize: "1rem" }} />
                {item.location}
              </p>
            )}
            {item.startedAt && (
              <p>
                <EventIcon sx={{ fontSize: "1rem" }} />
                {item.startedAt}
                {item.endsAt ? ` — ${item.endsAt}` : ""}
              </p>
            )}
          </div>
        </CardContent>

        {!isCustomer && (
          <CardActions>
            <Tooltip title="Delete event">
              <IconButton
                onClick={() => setConfirmDelete(true)}
                aria-label={`Delete event ${item.name}`}
              >
                <DeleteIcon color="error" />
              </IconButton>
            </Tooltip>
          </CardActions>
        )}
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDeleteEvent}
        title={`Delete "${item.name}"?`}
        description="Customers will no longer see this event."
        confirmLabel="Delete"
      />
    </>
  );
};

export default EventCard;
