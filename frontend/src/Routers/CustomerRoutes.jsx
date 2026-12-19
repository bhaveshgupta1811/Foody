import React, { Suspense, lazy } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

import Navbar from "../customers/components/Navbar/Navbar";
import HomePage from "../customers/pages/Home/HomePage";
import { CardGridSkeleton } from "../components/ui";

/* Route-level code splitting. The main bundle previously contained every
   screen in the app — including the admin forms and date pickers — on the
   very first paint of the landing page. HomePage stays eager because it is
   the landing route. */
const Cart = lazy(() => import("../customers/pages/Cart/Cart"));
const Profile = lazy(() => import("../customers/pages/Profile/Profile"));
const Restaurant = lazy(() => import("../customers/pages/Restaurant/Restaurant"));
const Search = lazy(() => import("../customers/components/Search/Search"));
const PaymentSuccess = lazy(() =>
  import("../customers/pages/PaymentSuccess/PaymentSuccess")
);
const PasswordChangeSuccess = lazy(() =>
  import("../customers/pages/Auth/PasswordChangeSuccess")
);
const NotFound = lazy(() => import("../customers/pages/NotFound/NotFound"));
const CreateRestaurantForm = lazy(() =>
  import("../Admin/AddRestaurants/CreateRestaurantForm")
);

const RouteFallback = () => (
  <div className="page-gutter" style={{ paddingTop: 40, paddingBottom: 40 }}>
    <CardGridSkeleton count={3} height={220} />
  </div>
);

const CustomerRoutes = () => {
  const location = useLocation();

  return (
    <div className="relative">
      {/* Navbar renders its own <header>; this wrapper only pins it. */}
      <div className="sticky top-0 z-50">
        <Navbar />
      </div>

      {/* Landmark target for the skip link in App.js. The app previously had
          almost no landmarks — one <nav>, one <main>, one <aside> in total. */}
      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<RouteFallback />}>
          {/* Keyed on pathname so each route mounts fresh and its entry
              animation actually replays on navigation. */}
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            {/* The auth modal is driven by pathname and renders over the home
                page, so /account/* intentionally resolves to HomePage. */}
            <Route path="/account/:register" element={<HomePage />} />
            <Route
              path="/restaurant/:city/:title/:id"
              element={<Restaurant />}
            />
            <Route path="/cart" element={<Cart />} />
            <Route path="/payment/success/:id" element={<PaymentSuccess />} />
            <Route path="/my-profile/*" element={<Profile />} />
            <Route path="/search" element={<Search />} />
            <Route
              path="/admin/add-restaurant"
              element={<CreateRestaurantForm />}
            />
            {/* The reset-password thunk navigates to the hyphenated path.
                The route was declared with underscores, so every successful
                password reset dead-ended on the 404 page. Both spellings now
                resolve, which also keeps any emailed links working. */}
            <Route
              path="/password-change-success"
              element={<PasswordChangeSuccess />}
            />
            <Route
              path="/password_change_success"
              element={<PasswordChangeSuccess />}
            />
            <Route path="/*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
};

export default CustomerRoutes;
