import { CARD_BOX, CARD_HOVER, MONO, worldPhase } from "../shared";
import type { UniverseTheme } from "../types";

const DECORATIVE = "'Cinzel Decorative', serif";
const CINZEL = "'Cinzel', serif";
const GOLD = "#E0B860";
const CREAM = "#F7ECD3";

const HOUSE_COLORS: Record<string, string> = {
  Gryffindor: "#8E1B22",
  Slytherin: "#17603C",
  Ravenclaw: "#234A94",
  Hufflepuff: "#8A6412",
};

/** A floating candle: a flame with its halo, over a short stick of wax. */
const candle = (x: number, y: number, size: number) =>
  [
    `radial-gradient(ellipse ${size}px ${size * 2}px at ${x}% ${y}%, #FFF3C4 0 35%, rgba(255,190,90,.85) 60%, transparent 100%)`,
    `radial-gradient(circle ${size * 16}px at ${x}% ${y}%, rgba(255,180,80,.2), transparent)`,
  ].join(", ");

export const harryPotterTheme: UniverseTheme = {
  id: "harrypotter",
  name: "Harry Potter",
  api: "Potter DB",
  tagline: "enchanted portraits from potterdb.com",
  color: {
    primary: GOLD,
    secondary: "#8E1B22",
    accent: "#9FB8FF",
    bg: "#120E1F",
    surface: "#221A33",
    ink: CREAM,
    inkMuted: "#C2B08F",
    onPrimary: "#1E1406",
  },
  type: {
    display: DECORATIVE,
    transform: "none",
    tracking: "0",
    weight: 700,
    scale: 0.74,
  },
  titleFx: { color: GOLD, textShadow: "0 0 .35em rgba(255,180,80,.35)" },
  // The Great Hall: candles floating under the enchanted night sky.
  backdrop: `${[
    candle(8, 34, 3),
    candle(46, 9, 2.5),
    candle(58, 24, 3.5),
    candle(69, 12, 2.5),
    candle(80, 30, 4),
    candle(93, 17, 3),
  ].join(
    ", ",
  )}, radial-gradient(circle at 1px 1px, rgba(247,236,211,.3) .5px, transparent 1px) 0 0/131px 173px, radial-gradient(circle at 1px 1px, rgba(247,236,211,.22) .5px, transparent 1px) 47px 61px/97px 139px, radial-gradient(ellipse at 50% 120%, rgba(224,140,50,.38), transparent 60%), linear-gradient(180deg,#0B0A1C 0%,#1A1230 55%,#24140F 100%)`,
  planet: {
    size: 74,
    sphere:
      "radial-gradient(circle at 60% 62%, rgba(255,214,120,.95) 0 3%, transparent 4%), radial-gradient(circle at 46% 70%, rgba(255,214,120,.85) 0 2.5%, transparent 3.5%), radial-gradient(circle at 70% 46%, rgba(255,214,120,.8) 0 2%, transparent 3%), radial-gradient(circle at 32% 28%, #E9C9F2 0%, #9A4E9E 26%, #5A1F5C 56%, #250B2C 86%, #0E0412 100%)",
    glow: "rgba(190,100,200,.4)",
    ring: GOLD,
    orbit: { rx: 544, ry: 176, phase: worldPhase(1) },
  },
  emblem: {
    box: {
      width: 34,
      height: 34,
      borderRadius: "6px 6px 17px 17px",
      background: `conic-gradient(${HOUSE_COLORS.Slytherin} 0 25%, ${HOUSE_COLORS.Ravenclaw} 0 50%, ${HOUSE_COLORS.Hufflepuff} 0 75%, ${HOUSE_COLORS.Gryffindor} 0)`,
      border: `2px solid ${GOLD}`,
      boxSizing: "border-box",
      display: "grid",
      placeItems: "center",
      flex: "none",
    },
    inner: {
      width: 8,
      height: 8,
      transform: "rotate(45deg)",
      background: GOLD,
    },
    text: "",
  },
  card: {
    tint: (c) => HOUSE_COLORS[c.group ?? ""] ?? "#4B3A66",
    box: {
      ...CARD_BOX,
      padding: "12px 12px 14px",
      alignItems: "center",
      textAlign: "center",
      background:
        "radial-gradient(ellipse at 50% 0%, rgba(255,214,140,.22), transparent 60%), linear-gradient(180deg, var(--tint), color-mix(in srgb, var(--tint) 45%, #0B0710))",
      border: `3px solid ${GOLD}`,
      borderRadius: 8,
      boxShadow:
        "inset 0 0 0 2px #1A1008, inset 0 0 0 3px rgba(224,184,96,.55), 0 22px 40px -14px rgba(0,0,0,.8)",
      color: CREAM,
    },
    kicker: {
      text: (c) => c.group ?? "No house",
      style: {
        fontFamily: CINZEL,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: ".2em",
        textTransform: "uppercase",
        color: "#FFE3A3",
      },
    },
    // The heart sits inside the arch's rounded corner.
    well: {
      flex: 1,
      minHeight: 0,
      width: "100%",
      boxSizing: "border-box",
      overflow: "hidden",
      border: `2px solid ${GOLD}`,
      borderRadius: "30px 30px 4px 4px",
      background: "radial-gradient(circle at 50% 40%, #4A3A2C, #17100C)",
      display: "grid",
      placeItems: "center",
    },
    img: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: "50% 15%",
    },
    // Varnish: darkened edges, like an old oil painting.
    imgOverlay:
      "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(20,10,4,.55) 100%)",
    name: {
      fontFamily: CINZEL,
      fontSize: 15,
      fontWeight: 700,
      lineHeight: 1.15,
      display: "-webkit-box",
      WebkitBoxOrient: "vertical",
      WebkitLineClamp: 2,
      overflow: "hidden",
    },
    meta: { fontFamily: MONO, fontSize: 11, color: "#EBD9B4" },
    empty: {
      kind: "initials",
      box: { fontFamily: DECORATIVE, fontSize: 40, color: GOLD },
    },
    // Lumos: wandlight following the cursor.
    hover: {
      ...CARD_HOVER,
      mixBlendMode: "soft-light",
      background:
        "radial-gradient(circle at var(--mx,50%) var(--my,50%), #FFFFFF 0%, rgba(200,220,255,.7) 18%, transparent 50%)",
    },
  },
  motion: {
    // "Wingardium Leviosa": the portraits float up into place.
    duration: 1000,
    easing: "cubic-bezier(.2,.9,.25,1)",
    stagger: 75,
    order: [2, 0, 4, 1, 5, 3],
    hidden: (i) => `translateY(90px) rotate(${i % 2 ? 5 : -5}deg) scale(.94)`,
    filterFrom: "brightness(.25)",
    portal: "doors",
    portalDuration: 900,
  },
  particle: {
    shape: "spark",
    colors: [GOLD, "#FFF3C4", "#9FB8FF", "#8E1B22"],
  },
};
