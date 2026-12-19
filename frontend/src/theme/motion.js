/**
 * Motion helpers derived from the LottieFiles Motion Design Skill.
 *
 * Project personality: PREMIUM, with one documented Playful exception for
 * commerce confirmations (add-to-cart, favourite toggle, quantity bump).
 *
 * The numeric values here mirror `src/theme/tokens.css`. Anything that can be
 * expressed in CSS should use the tokens directly — these exports exist for
 * the cases that genuinely need JS (per-item stagger delays, MUI transition
 * props, Lottie playback).
 */

/** Hard ceiling from the skill: total stagger must stay under 500ms. */
export const STAGGER_BUDGET_MS = 500;

/** Standard cascade delay for list/grid items. */
export const STAGGER_STEP_MS = 55;

/**
 * Per-item animation delay for a staggered list.
 *
 * The previous code used a raw `index * 80ms`, which on a 12-card restaurant
 * grid produced a 960ms cascade — the last card landed nearly a second after
 * the first, well past the skill's 500ms budget. Clamping means long lists
 * stay lively at the top and simply arrive together at the tail.
 *
 * @param {number} index Zero-based item index.
 * @param {number} [step] Delay between items in ms.
 * @returns {string} A CSS time value, e.g. `"165ms"`.
 */
export const staggerDelay = (index, step = STAGGER_STEP_MS) => {
  const maxSteps = Math.floor(STAGGER_BUDGET_MS / step);
  return `${Math.min(index, maxSteps) * step}ms`;
};

/**
 * Inline style object applying a clamped stagger delay.
 * Pair with `className="stagger"` (or any `anim-*` class).
 *
 * @example <div className="anim-fade-up stagger" style={stagger(i)} />
 */
export const stagger = (index, step = STAGGER_STEP_MS) => ({
  "--delay": staggerDelay(index, step),
});

/** Duration palette (ms) — mirrors the --dur-* tokens. */
export const DURATION = {
  instant: 120, // tooltip / hover feedback
  fast: 180, // button press / toggle
  base: 240, // card enter, state change
  modal: 360, // modal / dialog open
  exit: 260, // modal close (~72% of open)
  slow: 440, // page transition
  reveal: 900, // dramatic reveal (Lottie success)
};

/** Easing curves — mirrors the --ease-* tokens. */
export const EASING = {
  out: "cubic-bezier(0.16, 1, 0.3, 1)", // entrance
  in: "cubic-bezier(0.3, 0, 1, 1)", // exit (MD3 Accelerate)
  inOut: "cubic-bezier(0.4, 0, 0.2, 1)", // on-screen / ambient
  back: "cubic-bezier(0.175, 0.885, 0.32, 1.275)", // success (5-10% overshoot)
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)", // celebration (15-25%)
};

/**
 * True when the user has asked for reduced motion.
 *
 * CSS already handles this for every token-driven transition; this is for the
 * cases CSS cannot reach — chiefly deciding whether to mount a Lottie player
 * at all versus rendering its static icon fallback.
 */
export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
