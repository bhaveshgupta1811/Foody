import React, { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";

import OrderCard from "../../components/Order/OrderCard";
import { getUsersOrders } from "../../../State/Customers/Orders/Action";
import {
  EmptyState,
  ListSkeleton,
  SectionHeader,
} from "../../../components/ui";
import { stagger } from "../../../theme/motion";

/**
 * Order history.
 *
 * `order.loading` was stored in the reducer and never read, so this page
 * flashed "No orders yet" on every visit before the request resolved —
 * telling returning customers they had no order history.
 */
const Orders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const orders = useSelector((store) => store.order.orders);
  const loading = useSelector((store) => store.order.loading);
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  useEffect(() => {
    if (jwt) dispatch(getUsersOrders(jwt));
  }, [dispatch, jwt]);

  const orderItems = useMemo(
    () =>
      (orders || []).flatMap((order) =>
        (order.items || []).map((foodItem) => ({
          orderStatus: order.orderStatus,
          orderId: order.id,
          item: foodItem,
        }))
      ),
    [orders]
  );

  const renderBody = () => {
    if (loading && !orderItems.length) {
      return (
        <div className="w-full lg:w-1/2">
          <ListSkeleton count={4} height={104} />
        </div>
      );
    }

    if (!orderItems.length) {
      return (
        <EmptyState
          animation="empty-plate"
          title="No orders yet"
          description="Once you place an order it will show up here, along with its status."
          actionLabel="Browse restaurants"
          onAction={() => navigate("/")}
        />
      );
    }

    return (
      <div className="space-y-4 w-full lg:w-1/2">
        {orderItems.map(({ orderStatus, orderId, item }, index) => (
          <div
            className="stagger"
            style={stagger(index)}
            key={`${orderId}-${item.id}-${index}`}
          >
            <OrderCard status={orderStatus} order={item} />
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="account-page flex items-center flex-col">
      <SectionHeader
        icon={<ShoppingBagOutlinedIcon />}
        eyebrow="Order history"
        title="My orders"
      />
      {renderBody()}
    </div>
  );
};

export default Orders;
