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
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";

import { getCustomers } from "../../State/SuperAdmin/superAdmin.action";
import { EmptyState, StatusChip, TableSkeleton } from "../../components/ui";

const ROLE_LABELS = {
  ROLE_CUSTOMER: "Customer",
  ROLE_RESTAURANT_OWNER: "Restaurant owner",
  ROLE_ADMIN: "Administrator",
};

/**
 * All customers (super-admin view).
 *
 * Fixes: `key={item.name}` (users have no `name` field — rows were keyed
 * `undefined`), `src={item.imageUrl}` and `{item.brand}` (neither exists on
 * the user model), and the missing loading/empty states.
 *
 * Note the underlying thunk sends NO Authorization header, so this request
 * will 401 against the current backend, which guards `/api/**`. That is a
 * state-layer issue listed in the summary rather than changed here.
 */
const SuperAdminCustomerTable = ({ isDashboard, name }) => {
  const dispatch = useDispatch();
  const customers = useSelector((store) => store.superAdmin.customers);
  const loading = useSelector((store) => store.superAdmin.loading);

  useEffect(() => {
    dispatch(getCustomers());
  }, [dispatch]);

  const list = customers || [];
  const rows = isDashboard ? list.slice(0, 7) : list;

  const renderBody = () => {
    if (loading && !list.length) return <TableSkeleton rows={5} columns={5} />;

    if (!rows.length) {
      return (
        <TableRow>
          <TableCell colSpan={5} sx={{ border: 0, p: 0 }}>
            <EmptyState
              animation="no-results"
              size={120}
              title="No customers found"
              description="Registered customers will be listed here."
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
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            <Typography sx={{ fontWeight: 600, fontSize: "0.875rem" }}>
              {item.fullName}
            </Typography>
          </Box>
        </TableCell>
        <TableCell>
          <span className="admin-order-id">#{item.id}</span>
        </TableCell>
        <TableCell>{item.email}</TableCell>
        <TableCell>
          <StatusChip
            status="PENDING"
            label={ROLE_LABELS[item.role] || item.role}
            className="status-info"
            icon={undefined}
          />
        </TableCell>
      </TableRow>
    ));
  };

  return (
    <Box width="100%">
      <Card className="admin-food-card mt-1">
        <CardHeader
          title={name}
          avatar={<PeopleAltIcon sx={{ color: "var(--accent-text)" }} />}
          subheader={list.length ? `${list.length} total` : undefined}
          sx={{ pt: 2, alignItems: "center" }}
        />
        <TableContainer className="table-scroll">
          <Table aria-label={name || "Customers"} sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell>Avatar</TableCell>
                <TableCell>Full name</TableCell>
                <TableCell>User id</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>{renderBody()}</TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
};

export default SuperAdminCustomerTable;
