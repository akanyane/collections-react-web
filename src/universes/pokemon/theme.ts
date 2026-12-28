import { CARD_BOX, CARD_HOVER, MONO, worldPhase } from "../shared";
import type { UniverseTheme } from "../types";

export const pokemonTheme: UniverseTheme = {
  id: "pokemon",
  name: "Pokémon",
  api: "PokéAPI",
  tagline: "pixel sprites from PokéAPI",
  color: {
    primary: "#CC2A0B",
    secondary: "#FFCB05",
    accent: "#3DD6FF",
    bg: "#0B1026",
    surface: "#161D45",
    ink: "#F4F6FF",
    inkMuted: "#A9B1DA",
    onPrimary: "#FFFFFF",
  },
  type: {
    display: "'Lilita One', sans-serif",
    transform: "none",
    tracking: "0.01em",
    weight: 400,
  },
  backdrop:
    "radial-gradient(circle at 1px 1px, rgba(255,203,5,.16) 1px, transparent 1.6px) 0 0/22px 22px, radial-gradient(ellipse at 78% -10%, rgba(204,42,11,.55), transparent 60%), radial-gradient(ellipse at 4% 110%, rgba(61,214,255,.26), transparent 55%), #0B1026",
  planet: {
    size: 84,
    sphere:
      "radial-gradient(circle at 32% 28%, #FFF7C9 0%, #FFCB05 24%, #E5590F 58%, #6B1306 88%, #2A0702 100%)",
    glow: "rgba(255,190,40,.42)",
    ring: "#FFCB05",
    orbit: { rx: 300, ry: 95, phase: worldPhase(0) },
  },
  emblem: {
    box: {
      width: 34,
      height: 34,
      borderRadius: "50%",
      background:
        "linear-gradient(180deg,#CC2A0B 0 44%,#0B1026 44% 56%,#F4F6FF 56% 100%)",
      border: "2px solid #0B1026",
      boxShadow: "0 0 0 2px #FFCB05",
      display: "grid",
      placeItems: "center",
      flex: "none",
    },
    inner: {
      width: 10,
      height: 10,
      borderRadius: "50%",
      background: "#F4F6FF",
      border: "3px solid #0B1026",
    },
    text: "",
  },
  card: {
    box: {
      ...CARD_BOX,
      background: "linear-gradient(160deg,#FFF6CF 0%,#FFE27A 100%)",
      border: "4px solid #FFCB05",
      borderRadius: 16,
      boxShadow: "0 0 0 2px #1A1D4A, 0 22px 40px -12px rgba(0,0,0,.6)",
      color: "#1A1D4A",
    },
    well: {
      flex: 1,
      minHeight: 0,
      borderRadius: 10,
      background:
        "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #D6ECFF 68%, #A9CFF2 100%)",
      border: "2px solid #1A1D4A",
      display: "grid",
      placeItems: "center",
      overflow: "hidden",
    },
    img: {
      width: "92%",
      height: "92%",
      objectFit: "contain",
      imageRendering: "pixelated",
    },
    empty: { kind: "initials", box: {} },
    name: {
      fontFamily: "'Lilita One', sans-serif",
      fontSize: 21,
      lineHeight: 1,
    },
    meta: { fontFamily: MONO, fontSize: 11, color: "#3A3F75" },
    hover: {
      ...CARD_HOVER,
      mixBlendMode: "color-dodge",
      background:
        "radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,.75) 0%, transparent 42%), linear-gradient(115deg, transparent 12%, rgba(255,0,170,.38) 30%, rgba(0,230,255,.38) 48%, rgba(255,240,0,.38) 66%, transparent 84%)",
      backgroundSize: "100% 100%, 220% 220%",
      backgroundPosition: "center, var(--mx,50%) var(--my,50%)",
    },
  },
  motion: {
    duration: 620,
    easing: "cubic-bezier(.34,1.56,.64,1)",
    stagger: 70,
    order: [0, 1, 2, 3, 4, 5],
    hidden: () => "perspective(900px) rotateY(-100deg) translateZ(-40px)",
    portal: "circle",
  },
  particle: {
    shape: "spark",
    colors: ["#FFCB05", "#FFFFFF", "#3DD6FF", "#CC2A0B"],
  },
};
