import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";

import AddressCard from "../../components/Address/AddressCard";
import { EmptyState, SectionHeader } from "../../../components/ui";

const UsersAddresses = () => {
  const navigate = useNavigate();
  const addresses = useSelector((store) => store.auth.user?.addresses);

  return (
    <div className="account-page">
      <div className="flex items-center flex-col lg:px-10">
        <SectionHeader
          icon={<HomeOutlinedIcon />}
          eyebrow="Saved locations"
          title="Addresses"
        />

        {addresses?.length ? (
          <div className="flex justify-center flex-wrap gap-4">
            {addresses.map((item, index) => (
              <AddressCard key={item.id ?? index} item={item} index={index} />
            ))}
          </div>
        ) : (
          /* Addresses are created during checkout, so the CTA goes there
             rather than to a settings screen that does not exist. */
          <EmptyState
            animation="empty-plate"
            title="No saved addresses"
            description="Addresses you use at checkout are saved here so you can reuse them next time."
            actionLabel="Go to cart"
            onAction={() => navigate("/cart")}
          />
        )}
      </div>
    </div>
  );
};

export default UsersAddresses;
