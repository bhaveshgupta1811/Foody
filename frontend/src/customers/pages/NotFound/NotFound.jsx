import React from "react";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import SearchIcon from "@mui/icons-material/Search";

import { Lottie } from "../../../components/ui";

/* Previously a dead end — a 404 card with no way back. */
const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div
      className="not-found-page flex flex-col justify-center items-center"
      style={{ minHeight: "80dvh" }}
    >
      <div className="not-found-card">
        <Lottie name="no-results" size={150} />
        <p>404</p>
        <h1>Page not found</h1>
        <span>
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </span>

        <div className="flex flex-wrap gap-2 justify-center" style={{ marginTop: 26 }}>
          <Button
            variant="contained"
            onClick={() => navigate("/")}
            startIcon={<HomeOutlinedIcon />}
          >
            Back to home
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate("/search")}
            startIcon={<SearchIcon />}
          >
            Search dishes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
