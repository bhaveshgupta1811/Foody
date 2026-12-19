import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";

import { getAllEvents } from "../../../State/Customers/Restaurant/restaurant.action";
import EventCard from "../../../Admin/Events/EventCard";
import {
  EmptyState,
  ListSkeleton,
  SectionHeader,
} from "../../../components/ui";
import { stagger } from "../../../theme/motion";

/**
 * Restaurant events visible to customers.
 *
 * Note this reuses `Admin/Events/EventCard` with `isCustomer` to hide the
 * delete action — a cross-area import that predates this work and is left in
 * place, since the card is genuinely the same object in both contexts.
 */
const CustomerEvents = () => {
  const dispatch = useDispatch();
  const events = useSelector((store) => store.restaurant.events);
  const loading = useSelector((store) => store.restaurant.loading);
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  useEffect(() => {
    dispatch(getAllEvents({ jwt }));
  }, [dispatch, jwt]);

  const renderBody = () => {
    if (loading && !events?.length) {
      return <ListSkeleton count={2} height={300} />;
    }

    if (!events?.length) {
      return (
        <EmptyState
          animation="empty-plate"
          title="No events right now"
          description="When restaurants run offers or events, they'll be listed here."
        />
      );
    }

    return (
      <div className="flex flex-wrap gap-5">
        {events.map((item, index) => (
          <div
            className="stagger"
            style={stagger(index)}
            key={item.id ?? index}
          >
            <EventCard isCustomer item={item} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="account-page mt-5 px-5">
      <SectionHeader
        icon={<EventAvailableIcon />}
        eyebrow="Restaurant offers"
        title="Events"
      />
      {renderBody()}
    </div>
  );
};

export default CustomerEvents;
