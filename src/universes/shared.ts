import type { CSSProperties } from "react";

export const MONO = "'IBM Plex Mono', ui-monospace, monospace";
export const SANS = "'Manrope', system-ui, sans-serif";
export const SERIF = "'Instrument Serif', serif";

/** Base box shared by every universe card. */
export const CARD_BOX: CSSProperties = {
  position: "relative",
  overflow: "hidden",
  height: "100%",
  boxSizing: "border-box",
  padding: 10,
  display: "flex",
  flexDirection: "column",
  gap: 6,
};

/** Base hover layer. Fades in with --h (set by the card tilt handler). */
export const CARD_HOVER: CSSProperties = {
  position: "absolute",
  inset: 0,
  pointerEvents: "none",
  opacity: "var(--h, 0)",
  transition: "opacity 300ms ease",
};

/** Hub (neutral) palette. */
export const HUB = {
  space: "#05050A",
  ink: "#F2EFE8",
  inkSecondary: "#C9C6D6",
  inkMuted: "#8E8C9C",
  nebula:
    "radial-gradient(ellipse 55% 45% at 50% 52%, rgba(130,120,255,.10), transparent 70%), radial-gradient(ellipse 35% 28% at 84% 14%, rgba(255,120,200,.06), transparent 70%), #05050A",
  nebulaMobile:
    "radial-gradient(ellipse 80% 40% at 50% 32%, rgba(130,120,255,.12), transparent 70%), #05050A",
} as const;

/** Live worlds on the hub. They share one period, evenly spaced. */
const WORLD_SLOTS = 5;

/** Starting angle for a world. Slots are picked to keep the worlds far apart. */
export const worldPhase = (slot: number) =>
  0.5 + (slot * 2 * Math.PI) / WORLD_SLOTS;

export const formatCount = (n: number) => n.toLocaleString("en-US");

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);
