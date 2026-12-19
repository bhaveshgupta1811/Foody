import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";

import { store } from "./State/Store/store";
import AppThemeProvider from "./theme/ThemeModeContext";
import { NotificationProvider } from "./components/ui";
import Routers from "./Routers/Routers";

/**
 * Render smoke tests.
 *
 * This file previously contained the stock Create React App test asserting on
 * "learn react" text, which had not existed in this app for a long time — so
 * `npm test` failed before this change.
 *
 * These are deliberately shallow: they mount each area at a real route and
 * assert it renders without throwing. That is enough to catch the failure
 * modes a production build cannot — bad imports resolved at runtime, hooks
 * called conditionally, and the unguarded property access that this codebase
 * had a lot of (`item.food.images[0]`, `auth.user?.addresses.map`, etc.).
 *
 * The API is unavailable here, so every screen renders its loading or empty
 * state. That is the point: those states previously did not exist.
 */
const renderAt = (route) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <Provider store={store}>
        <AppThemeProvider>
          <NotificationProvider>
            <Routers />
          </NotificationProvider>
        </AppThemeProvider>
      </Provider>
    </MemoryRouter>
  );

describe("app shell", () => {
  test("home page renders the hero and nav", async () => {
    renderAt("/");
    expect(
      await screen.findByRole("heading", { name: /foody/i, level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  test("signed-out home page explains why restaurants are unavailable", async () => {
    /* The backend guards /api/** with .authenticated(), so a signed-out
       visitor cannot load restaurants. This used to shimmer forever. */
    renderAt("/");
    expect(
      await screen.findByText(/sign in to browse restaurants/i)
    ).toBeInTheDocument();
  });

  test("cart renders its empty state with a way out", async () => {
    renderAt("/cart");
    expect(await screen.findByText(/your cart is empty/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /browse restaurants/i })
    ).toBeInTheDocument();
  });

  test("search renders a labelled input", async () => {
    renderAt("/search");
    expect(
      await screen.findByLabelText(/search for a dish/i)
    ).toBeInTheDocument();
  });

  test("unknown route renders the 404 with recovery links", async () => {
    renderAt("/this-route-does-not-exist");
    expect(
      await screen.findByRole("heading", { name: /page not found/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /back to home/i })
    ).toBeInTheDocument();
  });

  test("admin area gates signed-out visitors instead of showing the form", async () => {
    /* Previously rendered the "Add your restaurant" form to anyone. */
    renderAt("/admin/restaurant");
    expect(
      await screen.findByText(/sign in to manage your restaurant/i)
    ).toBeInTheDocument();
  });

  test("account area exposes a mobile menu trigger", async () => {
    /* This is the regression test for the worst bug in the app: Profile
       rendered <ProfileNavigation /> with no props, so below 1080px the
       temporary Drawer could never open and Orders / Favourites / Addresses /
       Logout were all unreachable — with no trigger anywhere to open it.
       jsdom's matchMedia stub reports no match, so this renders the mobile
       branch, which must therefore offer a way in. */
    renderAt("/my-profile");
    expect(
      await screen.findByRole("button", { name: /account menu/i })
    ).toBeInTheDocument();
  });
});

describe("theme", () => {
  test("stamps the colour mode on the document element", () => {
    renderAt("/");
    const root = document.documentElement;
    expect(["dark", "light"]).toContain(root.getAttribute("data-theme"));
    /* Tailwind 3.3 darkMode: "class" keys off this, so the two must agree. */
    expect(root.classList.contains("dark")).toBe(
      root.getAttribute("data-theme") === "dark"
    );
  });
});
