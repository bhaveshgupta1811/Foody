// jest-dom adds custom jest matchers for asserting on DOM nodes.
import "@testing-library/jest-dom";

/* ── jsdom polyfills ──────────────────────────────────────────────────────
   jsdom implements neither of these, and both are load-bearing in this app:
   MUI's useMediaQuery and the reduced-motion check need matchMedia, and the
   Lottie player plus the home-page scroll reveal need IntersectionObserver.
   Without them, every render throws before the component is reached. */

if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

if (!window.IntersectionObserver) {
  class IntersectionObserverStub {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  window.IntersectionObserver = IntersectionObserverStub;
  global.IntersectionObserver = IntersectionObserverStub;
}

/* The app talks to a Spring backend on :5454. Tests run with no backend, so
   stub fetch to a rejected-but-handled shape rather than letting jsdom log a
   "not implemented" error for every request. */
if (!window.fetch) {
  window.fetch = () =>
    Promise.resolve({ ok: false, status: 503, json: () => Promise.resolve({}) });
}
