/**
 * Where the portal opens from. The hub records the planet's position on
 * screen right before navigating to a universe; the universe layer reads it
 * when it mounts to know where to grow its clip-path from (and where to
 * close it back into).
 */
export interface PortalOrigin {
  x: number;
  y: number;
}

// An origin only counts for the navigation it was recorded for.
const FRESH_MS = 1000;

let recorded: { origin: PortalOrigin; at: number } | null = null;

export const setPortalOrigin = (origin: PortalOrigin) => {
  recorded = { origin, at: performance.now() };
};

/**
 * The origin recorded by the hub for this navigation, or null when the page
 * was opened directly. Pure, so it's safe in a (double-invoked) state
 * initializer.
 */
export const readPortalOrigin = () =>
  recorded && performance.now() - recorded.at < FRESH_MS
    ? recorded.origin
    : null;

/** Radius big enough to cover the whole screen from any origin on it. */
export const coverRadius = () =>
  Math.ceil(Math.hypot(window.screen.width, window.screen.height) * 1.2);
