import { motion } from "motion/react";
import { coverRadius, type PortalOrigin } from "../lib/portal";
import type { UniverseTheme } from "../universes/types";

/** The ring/beam grows from the planet for this long before the portal opens. */
export const PORTAL_DELAY_MS = 380;
const DEFAULT_DURATION_MS = 750;

export const portalDuration = (theme: UniverseTheme) =>
  theme.motion.portalDuration ?? DEFAULT_DURATION_MS;

/** When the header and cards arrive, relative to the click. */
export const arrivalMs = (theme: UniverseTheme) => 300 + portalDuration(theme);

/** Nine wave points across the screen, crests alternating ±4%. */
const wave = (crest: number, flip: boolean) =>
  Array.from({ length: 9 }, (_, k) => {
    const up = (k % 2 === 1) !== flip;
    return `${k * 12.5}% ${crest + (up ? -4 : 4)}%`;
  }).join(", ");

/** A diamond with stair-stepped edges, like a circle drawn in big pixels. */
const pixelDiamond = (radius: number, { x, y }: PortalOrigin) => {
  const steps = 8;
  const at = (i: number) => (radius * i) / steps;
  // One quarter, from the top to the right; the others are its rotations.
  const quarter = Array.from({ length: steps }, (_, i) => [
    [at(i), at(i) - radius],
    [at(i + 1), at(i) - radius],
  ]).flat();
  const points = [0, 1, 2, 3].flatMap((turn) =>
    quarter.map(([dx, dy]) => {
      let [px, py] = [dx, dy];
      for (let i = 0; i < turn; i++) [px, py] = [-py, px];
      return `${x + px}px ${y + py}px`;
    }),
  );
  return `polygon(${points.join(", ")})`;
};

/** The clip-path that reveals the universe, closed or fully open. */
export const portalClip = (
  theme: UniverseTheme,
  open: boolean,
  origin: PortalOrigin,
  viewportHeight: number,
) => {
  switch (theme.motion.portal) {
    case "diagonal":
      return open
        ? "polygon(-30% 0%, 160% 0%, 130% 100%, -60% 100%)"
        : "polygon(-30% 0%, -30% 0%, -60% 100%, -60% 100%)";
    case "slit":
      // A horizontal slit at the planet's height opens vertically.
      return open
        ? "inset(0px 0px 0px 0px)"
        : `inset(${origin.y}px 0px ${viewportHeight - origin.y}px 0px)`;
    case "tide":
      // A wavy edge rises from below; swapping crests and troughs makes the
      // waves roll as it climbs.
      return open
        ? `polygon(${wave(-12, true)}, 100% 116%, 0% 116%)`
        : `polygon(${wave(112, false)}, 100% 116%, 0% 116%)`;
    case "doors":
      // Double doors at the planet's position slide apart.
      return open
        ? "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)"
        : `polygon(${origin.x}px 0%, ${origin.x}px 0%, ${origin.x}px 100%, ${origin.x}px 100%)`;
    case "pixel":
      // A diamond reaches √2 less far along its sides than at its corners.
      return pixelDiamond(open ? coverRadius() * Math.SQRT2 : 0, origin);
    default:
      return `circle(${open ? coverRadius() : 0}px at ${origin.x}px ${origin.y}px)`;
  }
};

/** Ease of the opening, as a cubic-bezier tuple for Motion. */
export const portalEase = (theme: UniverseTheme) => {
  const match = theme.motion.portalEasing?.match(/cubic-bezier\(([^)]+)\)/);
  return (match?.[1].split(",").map(Number) ?? [0.7, 0, 0.15, 1]) as [
    number,
    number,
    number,
    number,
  ];
};

interface PortalFlashProps {
  theme: UniverseTheme;
  origin: PortalOrigin;
}

/**
 * The light that marks the jump: an event-horizon ring growing out of the
 * planet, or for "slit" portals a beam drawn across the screen.
 */
export const PortalFlash = ({ theme, origin }: PortalFlashProps) => {
  const color = theme.planet.ring;
  const exit = { opacity: 0, transition: { duration: 0 } };

  if (theme.motion.portal === "slit") {
    const total = PORTAL_DELAY_MS + 700;
    const drawn = PORTAL_DELAY_MS / total;
    return (
      <motion.div
        aria-hidden="true"
        initial={{ transform: "scaleX(0) scaleY(1)", opacity: 1 }}
        animate={{
          transform: [
            "scaleX(0) scaleY(1)",
            "scaleX(1) scaleY(1)",
            "scaleX(1) scaleY(30)",
          ],
          opacity: [1, 1, 0],
          transition: {
            duration: total / 1000,
            times: [0, drawn, 1],
            ease: [
              [0.2, 0.8, 0.2, 1],
              [0.3, 0.6, 0.2, 1],
            ],
          },
        }}
        exit={exit}
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          top: origin.y - 1,
          height: 2,
          background: color,
          boxShadow: `0 0 24px ${color}, 0 0 4px #FFFFFF`,
          transformOrigin: `${origin.x}px 50%`,
          zIndex: 90,
          pointerEvents: "none",
          willChange: "transform, opacity",
        }}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={{ transform: "scale(0)", opacity: 0 }}
      animate={{
        transform: ["scale(0)", "scale(1.4)", "scale(34)"],
        opacity: [0, 1, 1, 0],
        transition: {
          transform: {
            duration: 1.28,
            times: [0, 0.297, 1],
            ease: [
              [0.2, 0.8, 0.2, 1],
              [0.3, 0.6, 0.2, 1],
            ],
          },
          opacity: { duration: 1.28, times: [0, 0.156, 0.297, 1] },
        },
      }}
      exit={exit}
      style={{
        position: "fixed",
        left: origin.x - 30,
        top: origin.y - 30,
        width: 60,
        height: 60,
        borderRadius: "50%",
        border: `2px solid ${color}`,
        boxShadow: `0 0 40px ${color}, inset 0 0 24px ${color}`,
        zIndex: 90,
        pointerEvents: "none",
        willChange: "transform, opacity",
      }}
    />
  );
};
