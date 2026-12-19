import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Avatar,
  AvatarGroup,
  Box,
  Button,
  Card,
  CardHeader,
  Chip,
  Menu,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";

import { updateOrderStatus } from "../../State/Admin/Order/restaurants.order.action";
import {
  EmptyState,
  StatusChip,
  TableSkeleton,
  useNotify,
} from "../../components/ui";

const ORDER_STATUS = [
  { label: "Pending", value: "PENDING" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Out for delivery", value: "OUT_FOR_DELIVERY" },
  { label: "Delivered", value: "DELIVERED" },
];

/**
 * Restaurant order table.
 *
 * Fixes:
 *  - Had no empty state: with no orders it rendered a bare header row.
 *  - Had no loading state other than a full-screen Backdrop that covered the
 *    whole dashboard, including the other table beside it.
 *  - Eight columns with an AvatarGroup and wrapped ingredient chips, with no
 *    horizontal-scroll affordance — unusable on a phone. `minWidth` plus the
 *    themed TableContainer overflow now make it scrollable, and the ingredient
 *    column is hidden on narrow screens.
 *  - `src={orderItem.food?.images[0]}` placed the optional chain on `food`
 *    rather than on `images`, so it still threw when images was undefined.
 *  - Missing keys on the Avatar, name `<p>`, ingredient Chip and status
 *    MenuItem maps.
 *  - Status changes gave no confirmation that anything had happened.
 */
const OrdersTable = ({ isDashboard, name }) => {
  const dispatch = useDispatch();
  const { notify } = useNotify();

  const orders = useSelector((store) => store.restaurantsOrder.orders);
  const loading = useSelector((store) => store.restaurantsOrder.loading);
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  const [anchorElArray, setAnchorElArray] = useState([]);

  const openStatusMenu = (event, index) => {
    const next = [...anchorElArray];
    next[index] = event.currentTarget;
    setAnchorElArray(next);
  };

  const closeStatusMenu = (index) => {
    const next = [...anchorElArray];
    next[index] = null;
    setAnchorElArray(next);
  };

  const handleUpdateOrder = (orderId, orderStatus, index, label) => {
    closeStatusMenu(index);
    dispatch(updateOrderStatus({ orderId, orderStatus, jwt }));
    notify(`Order #${orderId} marked as ${label.toLowerCase()}`, "success");
  };

  const list = orders || [];
  const rows = isDashboard ? list.slice(0, 7) : list;
  const columnCount = isDashboard ? 5 : 8;

  const renderBody = () => {
    if (loading && !list.length) {
      return <TableSkeleton rows={isDashboard ? 4 : 6} columns={columnCount} />;
    }

    if (!rows.length) {
      return (
        <TableRow>
          <TableCell colSpan={columnCount} sx={{ border: 0, p: 0 }}>
            <EmptyState
              animation="empty-plate"
              size={120}
              title="No orders yet"
              description="Orders placed by customers will appear here as they come in."
            />
          </TableCell>
        </TableRow>
      );
    }

    return rows.map((item, index) => (
      <TableRow hover key={item.id}>
        <TableCell>
          <span className="admin-order-id">#{item?.id}</span>
        </TableCell>

        <TableCell>
          <AvatarGroup max={4} sx={{ justifyContent: "start" }}>
            {item.items?.map((orderItem, i) => (
              <Avatar
                key={orderItem.id ?? i}
                alt={orderItem.food?.name || "Order item"}
                src={orderItem.food?.images?.[0]}
              />
            ))}
          </AvatarGroup>
        </TableCell>

        <TableCell>{item?.customer?.email}</TableCell>

        <TableCell>
          <span className="admin-order-price">₹{item?.totalAmount}</span>
        </TableCell>

        <TableCell>
          {item.items?.map((orderItem, i) => (
            <p key={orderItem.id ?? i}>{orderItem.food?.name}</p>
          ))}
        </TableCell>

        {!isDashboard && (
          <TableCell className="admin-table-col--wide">
            {item.items?.map((orderItem, i) => (
              <div className="flex gap-1 flex-wrap" key={orderItem.id ?? i}>
                {orderItem.ingredients?.map((ingredient) => (
                  <Chip key={ingredient} label={ingredient} size="small" variant="outlined" />
                ))}
              </div>
            ))}
          </TableCell>
        )}

        {!isDashboard && (
          <TableCell>
            <StatusChip status={item?.orderStatus} />
          </TableCell>
        )}

        {!isDashboard && (
          <TableCell sx={{ textAlign: "center" }}>
            <Button
              id={`order-status-button-${item?.id}`}
              aria-controls={
                anchorElArray[index] ? `order-status-menu-${item.id}` : undefined
              }
              aria-haspopup="true"
              aria-expanded={Boolean(anchorElArray[index])}
              onClick={(event) => openStatusMenu(event, index)}
              variant="outlined"
              size="small"
            >
              Update
            </Button>
            <Menu
              id={`order-status-menu-${item?.id}`}
              anchorEl={anchorElArray[index]}
              open={Boolean(anchorElArray[index])}
              onClose={() => closeStatusMenu(index)}
              MenuListProps={{
                "aria-labelledby": `order-status-button-${item.id}`,
              }}
            >
              {ORDER_STATUS.map((s) => (
                <MenuItem
                  key={s.value}
                  selected={item.orderStatus === s.value}
                  onClick={() =>
                    handleUpdateOrder(item.id, s.value, index, s.label)
                  }
                >
                  {s.label}
                </MenuItem>
              ))}
            </Menu>
          </TableCell>
        )}
      </TableRow>
    ));
  };

  return (
    <Box>
      <Card className="admin-order-card mt-1">
        <CardHeader
          title={name}
          avatar={<ReceiptLongIcon sx={{ color: "var(--accent-text)" }} />}
          subheader={
            list.length
              ? `${list.length} total`
              : undefined
          }
          sx={{ pt: 2, alignItems: "center" }}
        />
        <TableContainer className="table-scroll">
          <Table
            className="admin-orders-table"
            aria-label={name || "Orders"}
            sx={{ minWidth: isDashboard ? 520 : 860 }}
          >
            <TableHead>
              <TableRow>
                <TableCell>Id</TableCell>
                <TableCell>Items</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Price</TableCell>
                <TableCell>Name</TableCell>
                {!isDashboard && (
                  <TableCell className="admin-table-col--wide">
                    Ingredients
                  </TableCell>
                )}
                {!isDashboard && <TableCell>Status</TableCell>}
                {!isDashboard && (
                  <TableCell sx={{ textAlign: "center" }}>Update</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>{renderBody()}</TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default OrdersTable;
