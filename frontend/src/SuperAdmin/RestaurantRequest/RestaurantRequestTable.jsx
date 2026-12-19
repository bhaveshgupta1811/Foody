import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Avatar,
  Box,
  Card,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import AddCircleIcon from "@mui/icons-material/AddCircle";

import { getPendingCustomers } from "../../State/SuperAdmin/superAdmin.action";
import { EmptyState, TableSkeleton } from "../../components/ui";

/**
 * Pending restaurant-owner requests.
 *
 * This file was a copy-paste of the menu-item table: it read
 * `menu.menuItems` and rendered Image / Title / Category / Price / Quantity
 * columns, which had nothing whatsoever to do with restaurant requests.
 *
 * The backend does expose the right data — `SupperAdminController` has
 * `GET /api/pending-customers`, returning users awaiting restaurant-owner
 * approval — but the `getPendingCustomers` thunk was pointed at
 * `api/customers`, the same endpoint as `getCustomers`. Both are now fixed,
 * and this table renders the accounts that endpoint actually returns.
 *
 * Note: the backend has no approve/reject endpoint, so this is read-only.
 * Adding actions would require backend work.
 */
const RestaurantRequestTable = ({ isDashboard, name }) => {
  const dispatch = useDispatch();
  const pending = useSelector((store) => store.superAdmin.pendingCustomers);
  const loading = useSelector((store) => store.superAdmin.loading);
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  useEffect(() => {
    dispatch(getPendingCustomers(jwt));
  }, [dispatch, jwt]);

  const list = pending || [];
  const rows = isDashboard ? list.slice(0, 7) : list;

  const renderBody = () => {
    if (loading && !list.length) return <TableSkeleton rows={4} columns={4} />;

    if (!rows.length) {
      return (
        <TableRow>
          <TableCell colSpan={4} sx={{ border: 0, p: 0 }}>
            <EmptyState
              animation="no-results"
              size={120}
              title="No pending requests"
              description="Accounts awaiting restaurant-owner approval will appear here."
            />
          </TableCell>
        </TableRow>
      );
    }

    return rows.map((item) => (
      <TableRow hover key={item.id}>
        <TableCell>
          <Avatar alt={item.fullName}>
            {item.fullName?.[0]?.toUpperCase()}
          </Avatar>
        </TableCell>
        <TableCell>
          <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
            {item.fullName}
          </Typography>
        </TableCell>
        <TableCell>{item.email}</TableCell>
        <TableCell>
          <span className="admin-order-id">#{item.id}</span>
        </TableCell>
      </TableRow>
    ));
  };

  return (
    <Box width="100%">
      <Card className="admin-food-card mt-1">
        <CardHeader
          title={name}
          avatar={<AddCircleIcon sx={{ color: "var(--accent-text)" }} />}
          subheader={list.length ? `${list.length} awaiting review` : undefined}
          sx={{ pt: 2, alignItems: "center" }}
        />
        <TableContainer className="table-scroll">
          <Table
            aria-label={name || "Restaurant requests"}
            sx={{ minWidth: 540 }}
          >
            <TableHead>
              <TableRow>
                <TableCell>Avatar</TableCell>
                <TableCell>Full name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>User id</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>{renderBody()}</TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default RestaurantRequestTable;
