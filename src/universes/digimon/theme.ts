import { CARD_BOX, CARD_HOVER, MONO, SANS, worldPhase } from "../shared";
import type { UniverseTheme } from "../types";

const PIXEL = "'Pixelify Sans', sans-serif";
const NAVY = "#0A1B5C";
const ORANGE = "#FF8A1F";

/** An LCD's pixel grid. */
const grid = (color: string, size: number) =>
  `linear-gradient(${color} 1px, transparent 1px) 0 0/${size}px ${size}px, linear-gradient(90deg, ${color} 1px, transparent 1px) 0 0/${size}px ${size}px`;

export const digimonTheme: UniverseTheme = {
  id: "digimon",
  name: "Digimon",
  api: "Digi-API",
  tagline: "digivice records from digi-api.com",
  color: {
    primary: ORANGE,
    secondary: "#7FE3FF",
    accent: "#FFE14D",
    bg: "#0F2A9E",
    surface: "#1B3BC4",
    ink: "#FFFFFF",
    inkMuted: "#C3D0FF",
    onPrimary: "#1F0E00",
  },
  type: {
    display: PIXEL,
    transform: "none",
    tracking: "0",
    weight: 700,
  },
  titleFx: { textShadow: `.05em .05em 0 ${ORANGE}` },
  // The Digital World's wireframe sky.
  backdrop: `${grid("rgba(127,227,255,.13)", 40)}, radial-gradient(ellipse at 85% -10%, rgba(127,227,255,.45), transparent 55%), radial-gradient(ellipse at 0% 115%, rgba(255,138,31,.35), transparent 50%), #0F2A9E`,
  planet: {
    size: 74,
    sphere: `${grid("rgba(190,240,255,.28)", 9)}, radial-gradient(circle at 32% 28%, #D8F4FF 0%, #5B8CFF 26%, #2443D6 58%, #0C1766 88%, #050A33 100%)`,
    glow: "rgba(91,140,255,.45)",
    ring: ORANGE,
    orbit: { rx: 483, ry: 156, phase: worldPhase(3) },
  },
  emblem: {
    box: {
      width: 34,
      height: 34,
      borderRadius: "10px 10px 14px 14px",
      background: "linear-gradient(180deg,#F4F7FC,#B9C6DC)",
      boxShadow: `0 0 0 2px ${NAVY}, 0 0 0 4px ${ORANGE}`,
      display: "grid",
      placeItems: "center",
      flex: "none",
    },
    inner: {
      width: 20,
      height: 16,
      borderRadius: 3,
      background: `${grid("rgba(10,27,92,.35)", 4)}, #BFEFD9`,
      border: `2px solid ${NAVY}`,
    },
    text: "",
  },
  card: {
    box: {
      ...CARD_BOX,
      background: "linear-gradient(170deg,#F7F9FD 0%,#C9D4E8 100%)",
      borderRadius: "16px 16px 30px 30px",
      boxShadow: `inset 0 0 0 3px ${NAVY}, inset 0 0 0 6px ${ORANGE}, 0 22px 40px -14px rgba(3,8,48,.75)`,
      padding: "14px 14px 16px",
      color: NAVY,
    },
    kicker: {
      text: (c) => `DIGI-ID ${c.id.padStart(4, "0")}`,
      style: { fontFamily: MONO, fontSize: 10, letterSpacing: ".18em" },
    },
    well: {
      flex: 1,
      minHeight: 0,
      overflow: "hidden",
      borderRadius: 8,
      border: `4px solid ${NAVY}`,
      background: "linear-gradient(180deg,#E9FBF2 0%,#B5EBD3 100%)",
      display: "grid",
      placeItems: "center",
    },
    // The artwork has a white background: multiply melts it into the screen.
    img: {
      width: "100%",
      height: "100%",
      objectFit: "contain",
      padding: 4,
      mixBlendMode: "multiply",
    },
    imgOverlay: grid("rgba(10,27,92,.07)", 4),
    empty: {
      kind: "initials",
      box: { fontFamily: PIXEL, fontSize: 40, color: NAVY },
    },
    // The pixel face is hard to read this small (its B looks like an 8).
    name: {
      fontFamily: SANS,
      fontSize: 17,
      fontWeight: 800,
      lineHeight: 1.1,
      display: "-webkit-box",
      WebkitBoxOrient: "vertical",
      WebkitLineClamp: 2,
      overflow: "hidden",
    },
    meta: { fontFamily: MONO, fontSize: 11, color: "#33447F" },
    // The light of a digivolution, following the cursor.
    hover: {
      ...CARD_HOVER,
      mixBlendMode: "soft-light",
      background:
        "radial-gradient(circle at var(--mx,50%) var(--my,50%), #FFFFFF 0%, rgba(255,225,77,.7) 22%, transparent 55%)",
    },
  },
  motion: {
    // "Digivolve": spins up out of a flash of light.
    duration: 640,
    easing: "cubic-bezier(.22,1.3,.36,1)",
    stagger: 60,
    order: [0, 2, 4, 1, 3, 5],
    hidden: () => "perspective(900px) rotateY(180deg) scale(.35)",
    filterFrom: "brightness(3) saturate(0)",
    portal: "pixel",
  },
  particle: {
    shape: "burst",
    colors: [ORANGE, "#7FE3FF", "#FFE14D", "#FFFFFF"],
  },
};
