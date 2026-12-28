import { CARD_BOX, MONO, worldPhase } from "../shared";
import type { UniverseTheme } from "../types";

const CYAN = "#59C8FF";
const MICHROMA = "'Michroma', sans-serif";

const bar = `linear-gradient(${CYAN},${CYAN})`;
// HUD target brackets, 16px long and 2px thick, in each corner.
const CORNERS = [
  `${bar} left top/16px 2px no-repeat`,
  `${bar} left top/2px 16px no-repeat`,
  `${bar} right top/16px 2px no-repeat`,
  `${bar} right top/2px 16px no-repeat`,
  `${bar} left bottom/16px 2px no-repeat`,
  `${bar} left bottom/2px 16px no-repeat`,
  `${bar} right bottom/16px 2px no-repeat`,
  `${bar} right bottom/2px 16px no-repeat`,
].join(", ");

const SCANLINE_SWEEP = {
  position: "absolute",
  left: 0,
  right: 0,
  top: "-100%",
  height: "200%",
  pointerEvents: "none",
  opacity: "var(--h, 0)",
  transition: "opacity 300ms ease",
  mixBlendMode: "screen",
  background:
    "repeating-linear-gradient(0deg, rgba(111,211,255,0) 0 2px, rgba(111,211,255,.16) 2px 3px), linear-gradient(180deg, transparent 42%, rgba(111,211,255,.28) 50%, transparent 58%)",
} as const;

export const starWarsTheme: UniverseTheme = {
  id: "starwars",
  name: "Star Wars",
  api: "akabab/starwars-api",
  tagline: "holorecords from akabab/starwars-api",
  color: {
    primary: CYAN,
    secondary: "#E8C25A",
    accent: "#FF4A3D",
    bg: "#03060A",
    surface: "#0A1420",
    ink: "#E6F4FF",
    inkMuted: "#8FA9BF",
    onPrimary: "#03060A",
  },
  type: {
    display: MICHROMA,
    transform: "uppercase",
    tracking: "0.14em",
    weight: 400,
    scale: 0.56,
  },
  // A nod to the opening crawl.
  titleFx: {
    transform: "perspective(700px) rotateX(16deg)",
    transformOrigin: "0% 100%",
    color: "#E8C25A",
  },
  backdrop:
    "radial-gradient(circle at 1px 1px, rgba(230,244,255,.55) .6px, transparent 1.1px) 0 0/37px 41px, radial-gradient(circle at 1px 1px, rgba(230,244,255,.35) .5px, transparent 1px) 13px 17px/53px 59px, linear-gradient(rgba(89,200,255,.07) 1px, transparent 1px) 0 0/100% 48px, radial-gradient(ellipse at 50% 120%, rgba(89,200,255,.3), transparent 55%), radial-gradient(ellipse at 90% -10%, rgba(232,194,90,.14), transparent 50%), #03060A",
  planet: {
    size: 68,
    sphere:
      "radial-gradient(circle at 70% 30%, rgba(255,240,210,.5) 0, transparent 20%), repeating-linear-gradient(-14deg, rgba(20,12,8,0) 0 9px, rgba(20,12,8,.16) 9px 13px), radial-gradient(circle at 32% 28%, #F4E3C1 0%, #C9A27A 30%, #7A5A44 60%, #2B1E18 88%, #0D0806 100%)",
    glow: "rgba(89,200,255,.38)",
    ring: CYAN,
    orbit: { rx: 600, ry: 195, phase: worldPhase(4) },
  },
  emblem: {
    box: {
      width: 34,
      height: 34,
      borderRadius: "50%",
      background: `repeating-radial-gradient(circle, ${CYAN} 0 1.5px, transparent 1.5px 5px)`,
      boxShadow: "0 0 14px rgba(89,200,255,.7)",
      display: "grid",
      placeItems: "center",
      flex: "none",
    },
    inner: {
      width: 34,
      height: 2,
      background: "#E6F4FF",
      boxShadow: `0 0 6px ${CYAN}`,
    },
    text: "",
  },
  card: {
    box: {
      ...CARD_BOX,
      background: `${CORNERS}, linear-gradient(180deg, #0B1726 0%, #04080D 100%)`,
      border: "1px solid rgba(89,200,255,.18)",
      borderRadius: 3,
      boxShadow: "0 24px 50px -24px rgba(89,200,255,.45)",
      color: "#E6F4FF",
    },
    kicker: {
      text: (c) => `HOLO-ID ${c.id.padStart(3, "0")}`,
      style: {
        fontFamily: MONO,
        fontSize: 10,
        letterSpacing: ".22em",
        color: CYAN,
      },
    },
    well: {
      flex: 1,
      minHeight: 0,
      position: "relative",
      overflow: "hidden",
      borderRadius: 2,
      background:
        "radial-gradient(ellipse at 50% 115%, rgba(89,200,255,.5), transparent 60%), #06101A",
      boxShadow: "inset 0 0 0 1px rgba(89,200,255,.25)",
    },
    // Images are vertical (~3:4, sometimes ~1:2): weight the crop to the top
    // to keep faces. Transparent PNGs float on the well's projector glow.
    img: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: "50% 18%",
    },
    imgOverlay:
      "repeating-linear-gradient(0deg, rgba(3,6,10,.22) 0 1px, transparent 1px 3px)",
    name: {
      fontFamily: MICHROMA,
      fontSize: 12,
      lineHeight: 1.3,
      textTransform: "uppercase",
      letterSpacing: ".06em",
    },
    meta: {
      fontFamily: MONO,
      fontSize: 11,
      color: "#8FA9BF",
      textTransform: "uppercase",
      letterSpacing: ".06em",
    },
    empty: {
      kind: "reticle",
      box: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        fontFamily: MICHROMA,
        fontSize: 28,
        color: CYAN,
        textShadow: "0 0 12px rgba(89,200,255,.8)",
        background:
          "linear-gradient(rgba(89,200,255,.35),rgba(89,200,255,.35)) center/1px 100% no-repeat, linear-gradient(rgba(89,200,255,.35),rgba(89,200,255,.35)) center/100% 1px no-repeat, repeating-radial-gradient(circle at center, transparent 0 22px, rgba(89,200,255,.22) 22px 23px), repeating-linear-gradient(0deg, rgba(89,200,255,.06) 0 1px, transparent 1px 3px), #06101A",
      },
      caption: {
        text: "NO HOLORECORD",
        style: {
          fontFamily: MONO,
          fontSize: 9,
          letterSpacing: ".22em",
          color: "#8FA9BF",
          textShadow: "none",
          background: "#06101A",
          padding: "2px 6px",
        },
      },
    },
    hover: { ...SCANLINE_SWEEP, animation: "sw-scan 2.2s linear infinite" },
    hoverReduced: SCANLINE_SWEEP,
  },
  motion: {
    // "Holo materialise", from the middle of the row outwards.
    duration: 560,
    easing: "cubic-bezier(.16,1,.3,1)",
    stagger: 70,
    order: (index, count) => Math.abs(index - (count - 1) / 2),
    hidden: () => "scaleY(.03) scaleX(1.08)",
    filterFrom: "brightness(2.6) blur(3px)",
    portal: "slit",
    portalDuration: 750,
  },
  particle: {
    shape: "streak",
    colors: [CYAN, "#E6F4FF", "#E8C25A", "#FF4A3D"],
  },
};
