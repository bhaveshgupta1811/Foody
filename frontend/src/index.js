import React from "react";
import ReactDOM from "react-dom/client";

/* ── Stylesheet order is load-bearing ─────────────────────────────────────
   css-loader emits a CSS file's @import-ed modules BEFORE that file's own
   rules, regardless of where the @import sits. So the cascade is controlled
   from here, with JS imports, rather than with @import inside a stylesheet.

   1. tokens      — custom properties, must be defined before anything reads them
   2. base        — reset, body, focus, scrollbar, keyframes, motion utilities
   3. tailwind    — Preflight + utilities (previously stranded at line 427 of
                    a 1169-line index.css, so Preflight landed after ~426
                    lines of custom CSS)
   4. index       — component layer; intentionally beats Tailwind utilities  */
import "./theme/tokens.css";
import "./styles/base.css";
import "./styles/tailwind.css";
import "./index.css";

import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./State/Store/store";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <App />
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();
