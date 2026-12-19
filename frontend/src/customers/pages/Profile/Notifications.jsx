import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

import { getUsersNotificationAction } from "../../../State/Customers/Orders/Action";
import {
  EmptyState,
  ListSkeleton,
  SectionHeader,
} from "../../../components/ui";
import { stagger } from "../../../theme/motion";

const Notifications = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((store) => store.order.notifications);
  const loading = useSelector((store) => store.order.loading);

  useEffect(() => {
    dispatch(getUsersNotificationAction());
  }, [dispatch]);

  const renderBody = () => {
    /* Previously flashed "No notifications" before the fetch resolved. */
    if (loading && !notifications?.length) {
      return <ListSkeleton count={3} height={76} />;
    }

    if (!notifications?.length) {
      return (
        <EmptyState
          animation="empty-plate"
          title="No notifications"
          description="Order updates and restaurant announcements will appear here."
        />
      );
    }

    return notifications.map((item, index) => (
      <Card
        className="account-notification-card stagger anim-fade-up"
        style={stagger(index)}
        key={item.id ?? index}
      >
        <CardContent sx={{ py: 2 }}>
          <p>{item.message}</p>
        </CardContent>
      </Card>
    ));
  };

  return (
    <div className="account-page space-y-4 px-5 lg:px-20">
      <SectionHeader
        icon={<NotificationsNoneIcon />}
        eyebrow="Updates"
        title="Notifications"
      />
      {renderBody()}
    </div>
  );
};

export default Notifications;
