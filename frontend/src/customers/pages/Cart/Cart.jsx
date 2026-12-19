import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Button, Card, Divider, Grid, TextField } from "@mui/material";
import { Formik, Field, Form } from "formik";
import * as Yup from "yup";
import AddLocationAltIcon from "@mui/icons-material/AddLocationAlt";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";

import AddressCard from "../../components/Address/AddressCard";
import CartItemCard from "../../components/CartItem/CartItemCard";
import { createOrder } from "../../../State/Customers/Orders/Action";
import { findCart } from "../../../State/Customers/Cart/cart.action";
import { isValid } from "../../util/ValidToOrder";
import { cartTotal } from "./totalPay";
import {
  AppModal,
  EmptyState,
  ListSkeleton,
  SectionHeader,
  SubmitButton,
  useNotify,
} from "../../../components/ui";
import { stagger } from "../../../theme/motion";

const initialValues = {
  streetAddress: "",
  state: "",
  pincode: "",
  city: "",
};

const validationSchema = Yup.object().shape({
  streetAddress: Yup.string().trim().required("Street address is required"),
  state: Yup.string().trim().required("State is required"),
  pincode: Yup.string()
    .required("Pincode is required")
    .matches(/^\d{6}$/, "Pincode must be exactly 6 digits"),
  city: Yup.string().trim().required("City is required"),
});

/**
 * Cart and checkout.
 *
 * Fixes:
 *  1. `createOrderUsingSelectedAddress(deliveryAddress)` accepted the address
 *     the user picked and then discarded it, hardcoding
 *     `{fullName:"ashok", city:"gujrat", postalCode:"599000"}`. Every order
 *     placed from a saved address shipped to Gujarat. It now uses the
 *     argument. Identical payload shape — no API change.
 *
 *  2. The bill listed ₹21 delivery + ₹5 platform + ₹33 GST (₹59 of fees) but
 *     only added ₹33 to the total. More importantly, OrderServiceImplementation
 *     sets the order amount to `calculateCartTotals(cart)` — items only — so
 *     NONE of those fees were ever charged. The bill now reflects what the
 *     backend actually bills. Reinstating real fees is a backend change.
 *
 *  3. `auth.user?.addresses.map(...)` optional-chained `user` but not
 *     `addresses`, so it threw for any user who had never saved one.
 *
 *  4. `cart.loading` was stored and never read, so the real cart flashed
 *     "Your Cart Is Empty" on every visit before the data arrived.
 *
 *  5. The single-restaurant warning used `<Snackbar severity=...>` (not a
 *     valid Snackbar prop, so silently ignored — the toast rendered grey with
 *     no severity) and `useState()` with no initial value.
 *
 *  6. `error={!ErrorMessage("field")}` called a component as a function,
 *     which always returns a truthy element, so `error` was permanently
 *     false on all four fields and the outline never turned red.
 */
const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notify } = useNotify();

  const cartItems = useSelector((store) => store.cart.cartItems);
  const cartLoading = useSelector((store) => store.cart.loading);
  const user = useSelector((store) => store.auth.user);
  const authJwt = useSelector((store) => store.auth.jwt);

  const [openAddressModal, setOpenAddressModal] = useState(false);
  const [placing, setPlacing] = useState(false);

  const jwt = authJwt || localStorage.getItem("jwt");
  const addresses = user?.addresses || [];
  const items = cartItems || [];
  const itemTotal = cartTotal(items);

  useEffect(() => {
    if (jwt) dispatch(findCart(jwt));
  }, [dispatch, jwt]);

  const placeOrder = (deliveryAddress) => {
    if (!items.length) return;

    if (!isValid(items)) {
      notify(
        "Your cart has items from more than one restaurant. Please order from one at a time.",
        "warning"
      );
      return;
    }

    setPlacing(true);
    dispatch(
      createOrder({
        jwt,
        order: {
          restaurantId: items[0].food?.restaurant?.id,
          deliveryAddress: {
            fullName: deliveryAddress.fullName || user?.fullName,
            streetAddress: deliveryAddress.streetAddress,
            city: deliveryAddress.city,
            state: deliveryAddress.state,
            postalCode: deliveryAddress.postalCode,
            country: deliveryAddress.country || "India",
          },
        },
      })
    );
    /* createOrder redirects to the hosted payment page via
       window.location.href, so this only resets if that never happens. */
    window.setTimeout(() => setPlacing(false), 6000);
  };

  /* Form submit — maps the form's `pincode` onto the API's `postalCode`. */
  const handleNewAddressSubmit = (values) => {
    placeOrder({
      fullName: user?.fullName,
      streetAddress: values.streetAddress,
      city: values.city,
      state: values.state,
      postalCode: values.pincode,
      country: "India",
    });
    setOpenAddressModal(false);
  };

  if (cartLoading && !items.length) {
    return (
      <main className="cart-page page-gutter" style={{ paddingTop: 40 }}>
        <ListSkeleton count={3} height={120} />
      </main>
    );
  }

  if (!items.length) {
    return (
      <div className="cart-empty-state flex justify-center items-center" style={{ minHeight: "80dvh" }}>
        <EmptyState
          animation="empty-cart"
          size={190}
          title="Your cart is empty"
          description="Browse nearby restaurants and add a dish to get started."
          actionLabel="Browse restaurants"
          onAction={() => navigate("/")}
        />
      </div>
    );
  }

  return (
    <>
      <main className="cart-page lg:flex justify-between">
        <section className="cart-page__summary lg:w-[34%] space-y-5 lg:min-h-screen pt-8">
          <div className="px-5">
            <h1 className="section-heading" style={{ fontSize: "1.3rem" }}>
              Your order
            </h1>
            <p className="section-subheading">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>

          {items.map((item, i) => (
            <div className="stagger" style={stagger(i)} key={item.id}>
              <CartItemCard item={item} />
            </div>
          ))}

          <Card className="cart-bill-card">
            <div className="px-5">
              <p
                className="account-page-eyebrow"
                style={{ paddingTop: 18, marginBottom: 10 }}
              >
                Bill details
              </p>

              <div className="cart-bill-row">
                <span>Item total</span>
                <span>₹{itemTotal}</span>
              </div>
              <div className="cart-bill-row">
                <span>Delivery</span>
                <span style={{ color: "var(--success-text)", fontWeight: 700 }}>
                  Free
                </span>
              </div>

              <div className="cart-bill-row cart-bill-row--total">
                <span>Total</span>
                <span>₹{itemTotal}</span>
              </div>
            </div>
          </Card>
        </section>

        <Divider orientation="vertical" flexItem />

        <section className="cart-page__addresses lg:w-[66%] px-5 pb-10 lg:pb-0">
          <SectionHeader
            icon={<AddLocationAltIcon />}
            eyebrow="Step 2 of 2"
            title="Choose a delivery address"
            as="h2"
          />

          <div className="flex gap-5 flex-wrap justify-center">
            {addresses.map((item, index) => (
              <AddressCard
                key={item.id ?? index}
                handleSelectAddress={placeOrder}
                item={item}
                showButton
                loading={placing}
                index={index}
              />
            ))}

            <Card className="cart-add-address-card w-64 p-5 flex flex-col justify-center items-center gap-4">
              <AddLocationAltIcon
                sx={{ fontSize: "2rem", color: "var(--accent-text)" }}
              />
              <p style={{ fontWeight: 700 }}>
                {addresses.length ? "Add a new address" : "Add your first address"}
              </p>
              <Button
                onClick={() => setOpenAddressModal(true)}
                fullWidth
                variant="contained"
                startIcon={<AddLocationAltIcon />}
              >
                Add address
              </Button>
            </Card>
          </div>

          {!addresses.length && (
            <p
              className="section-subheading"
              style={{ textAlign: "center", marginTop: 20 }}
            >
              You have no saved addresses yet — add one above to place this order.
            </p>
          )}
        </section>
      </main>

      <AppModal
        open={openAddressModal}
        onClose={() => setOpenAddressModal(false)}
        title="Add a delivery address"
        description="We'll deliver this order here and save the address for next time."
      >
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleNewAddressSubmit}
        >
          {({ errors, touched, isSubmitting }) => (
            <Form>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Field
                    name="streetAddress"
                    as={TextField}
                    label="Street address"
                    fullWidth
                    autoFocus
                    autoComplete="street-address"
                    error={Boolean(touched.streetAddress && errors.streetAddress)}
                    helperText={touched.streetAddress && errors.streetAddress}
                  />
                </Grid>
                {/* These were `xs={6}` with no breakpoint, so they stayed
                    two-up even on a 360px phone. */}
                <Grid item xs={12} sm={6}>
                  <Field
                    name="state"
                    as={TextField}
                    label="State"
                    fullWidth
                    autoComplete="address-level1"
                    error={Boolean(touched.state && errors.state)}
                    helperText={touched.state && errors.state}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Field
                    name="pincode"
                    as={TextField}
                    label="Pincode"
                    fullWidth
                    inputMode="numeric"
                    autoComplete="postal-code"
                    error={Boolean(touched.pincode && errors.pincode)}
                    helperText={touched.pincode && errors.pincode}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Field
                    name="city"
                    as={TextField}
                    label="City"
                    fullWidth
                    autoComplete="address-level2"
                    error={Boolean(touched.city && errors.city)}
                    helperText={touched.city && errors.city}
                  />
                </Grid>
                <Grid item xs={12}>
                  <SubmitButton
                    loading={isSubmitting || placing}
                    loadingText="Placing order…"
                    startIcon={<ShoppingBagOutlinedIcon />}
                  >
                    Deliver here · ₹{itemTotal}
                  </SubmitButton>
                </Grid>
              </Grid>
            </Form>
          )}
        </Formik>
      </AppModal>
    </>
  );
};

export default Cart;
