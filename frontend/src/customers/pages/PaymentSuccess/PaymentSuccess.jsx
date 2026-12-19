import React, { useEffect } from "react";
import { Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";

import { clearCartAction } from "../../../State/Customers/Cart/cart.action";
import { Lottie } from "../../../components/ui";

/**
 * Post-payment confirmation.
 *
 * This is the app's one true celebration moment, so it gets the
 * `order-success` Lottie: a trim-path checkmark drawing on over a ring that
 * scales in with a ~6% overshoot, one-shot at 900ms — the skill's "dramatic
 * reveal" tier. It does not loop; a success that keeps re-celebrating reads
 * as a loading spinner.
 *
 * Copy fix: "Have A Grate Day !".
 */
const PaymentSuccess = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const authJwt = useSelector((store) => store.auth.jwt);
  const jwt = authJwt || localStorage.getItem("jwt");

  useEffect(() => {
    /* clearCartAction reads the token itself, but pass it through for
       consistency with every other cart thunk. */
    dispatch(clearCartAction(jwt));
  }, [dispatch, jwt]);

  return (
    <div className="payment-success-page px-5">
      <div
        className="flex flex-col items-center justify-center"
        style={{ minHeight: "80dvh" }}
      >
        <div className="payment-success-card w-full sm:w-[26rem] flex flex-col items-center text-center">
          <Lottie name="order-success" size={160} loop={false} />

          <h1 className="pt-3 pb-2 text-2xl font-semibold">Order confirmed</h1>
          <p style={{ color: "var(--text-muted)", lineHeight: 1.6 }}>
            Thank you for your order — the restaurant has been notified and is
            getting started.
          </p>
          <p
            style={{
              marginTop: 10,
              color: "var(--text-secondary)",
              fontWeight: 600,
            }}
          >
            Have a great day!
          </p>

          <div className="flex flex-col gap-2 w-full" style={{ marginTop: 26 }}>
            <Button
              variant="contained"
              onClick={() => navigate("/my-profile/orders")}
              startIcon={<ReceiptLongOutlinedIcon />}
              fullWidth
            >
              Track my order
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/")}
              startIcon={<HomeOutlinedIcon />}
              fullWidth
            >
              Back to home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
