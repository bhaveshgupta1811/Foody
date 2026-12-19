import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  Card,
  CardHeader,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CategoryIcon from "@mui/icons-material/Category";

import CreateCategory from "./CreateCategory";
import {
  AppModal,
  EmptyState,
  TableSkeleton,
} from "../../components/ui";

/**
 * Food categories.
 *
 * Had no loading state and no empty state — with no categories it rendered a
 * bare header row, and its modal's `aria-labelledby` pointed at
 * "modal-modal-title", an id that was never rendered.
 */
const Category = () => {
  const categories = useSelector((store) => store.restaurant.categories);
  const loading = useSelector((store) => store.restaurant.loading);
  const [openCreate, setOpenCreate] = useState(false);

  const list = categories || [];

  const renderBody = () => {
    if (loading && !list.length) {
      return <TableSkeleton rows={4} columns={2} />;
    }

    if (!list.length) {
      return (
        <TableRow>
          <TableCell colSpan={2} sx={{ border: 0, p: 0 }}>
            <EmptyState
              animation="empty-plate"
              size={120}
              title="No categories yet"
              description="Categories group your dishes — for example Starters, Mains and Desserts. Customers filter by them on your menu."
              actionLabel="Create a category"
              onAction={() => setOpenCreate(true)}
            />
          </TableCell>
        </TableRow>
      );
    }

    return list.map((item) => (
      <TableRow hover key={item.id}>
        <TableCell>
          <span className="admin-order-id">#{item?.id}</span>
        </TableCell>
        <TableCell>{item.name}</TableCell>
      </TableRow>
    ));
  };

  return (
    <div className="admin-ingredients-page p-4">
      <Card className="admin-food-card mt-1">
        <CardHeader
          title="Food categories"
          avatar={<CategoryIcon sx={{ color: "var(--accent-text)" }} />}
          subheader={list.length ? `${list.length} total` : undefined}
          sx={{ pt: 2, alignItems: "center" }}
          action={
            <Tooltip title="Create a category">
              <IconButton
                onClick={() => setOpenCreate(true)}
                aria-label="Create a category"
              >
                <AddIcon />
              </IconButton>
            </Tooltip>
          }
        />
        <TableContainer className="table-scroll">
          <Table aria-label="Food categories">
            <TableHead>
              <TableRow>
                <TableCell>Id</TableCell>
                <TableCell>Name</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>{renderBody()}</TableBody>
          </Table>
        </TableContainer>
      </Card>

      <AppModal
        open={openCreate}
        onClose={() => setOpenCreate(false)}
        title="Create a food category"
        description="Group similar dishes so customers can filter your menu."
      >
        <CreateCategory handleClose={() => setOpenCreate(false)} />
      </AppModal>
    </div>
  );
};

export default Category;
