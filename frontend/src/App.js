import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import AppThemeProvider from "./theme/ThemeModeContext";
import { NotificationProvider } from "./components/ui";
import Routers from "./Routers/Routers";

import { getUser } from "./State/Authentication/Action";
import { findCart } from "./State/Customers/Cart/cart.action";
import {
  getAllRestaurantsAction,
  getRestaurantByUserId,
} from "./State/Customers/Restaurant/restaurant.action";

function App() {
  const dispatch = useDispatch();
  /* Narrowed from `useSelector((store) => store)`. The whole-store pattern was
     used in every connected component, so every one of them re-rendered on
     every dispatched action. */
  const jwt = useSelector((store) => store.auth.jwt);
  const user = useSelector((store) => store.auth.user);
  const storedJwt = localStorage.getItem("jwt");
  const token = jwt || storedJwt;

  /* Session hydration. Note that the backend guards `/api/**` with
     `.authenticated()`, so restaurants genuinely cannot be fetched while
     signed out — HomePage renders a signed-out state rather than spinning. */
  useEffect(() => {
    if (!token) return;
    dispatch(getUser(token));
    dispatch(findCart(token));
    dispatch(getAllRestaurantsAction(token));
  }, [dispatch, token]);

  useEffect(() => {
    if (user?.role === "ROLE_RESTAURANT_OWNER" && token) {
      dispatch(getRestaurantByUserId(token));
    }
  }, [dispatch, user?.role, token]);

  return (
    <AppThemeProvider>
      <NotificationProvider>
        {/* Keyboard users can jump past the nav on every page. */}
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <Routers />
      </NotificationProvider>
    </AppThemeProvider>
  );
}

export default App;
