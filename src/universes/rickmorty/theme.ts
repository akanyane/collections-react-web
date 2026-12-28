import { CARD_BOX, CARD_HOVER, MONO, SANS, worldPhase } from "../shared";
import type { UniverseTheme } from "../types";

export const rickMortyTheme: UniverseTheme = {
  id: "rickmorty",
  name: "Rick and Morty",
  api: "Rick and Morty API",
  tagline: "portraits from the Rick and Morty API",
  color: {
    primary: "#97CE4C",
    secondary: "#00B5CC",
    accent: "#F0E14A",
    bg: "#04100D",
    surface: "#0C1F19",
    ink: "#EAFFD0",
    inkMuted: "#9DBF8A",
    onPrimary: "#04100D",
  },
  type: {
    display: "'Rubik Wet Paint', cursive",
    transform: "none",
    tracking: "0",
    weight: 400,
  },
  backdrop:
    "radial-gradient(circle at 76% 28%, rgba(151,206,76,.38), transparent 38%), radial-gradient(circle at 16% 84%, rgba(0,181,204,.26), transparent 42%), repeating-radial-gradient(circle at 76% 28%, rgba(151,206,76,.07) 0 2px, transparent 2px 26px), #04100D",
  planet: {
    size: 72,
    sphere:
      "repeating-conic-gradient(from 10deg at 62% 58%, rgba(4,16,13,0) 0 16deg, rgba(4,16,13,.22) 16deg 26deg), radial-gradient(circle at 30% 30%, #F0FFC4 0%, #97CE4C 26%, #1F8A64 60%, #063326 86%, #021510 100%)",
    glow: "rgba(151,206,76,.45)",
    ring: "#97CE4C",
    orbit: { rx: 470, ry: 150, phase: worldPhase(3) },
  },
  emblem: {
    box: {
      width: 34,
      height: 34,
      borderRadius: "50%",
      background:
        "conic-gradient(from 20deg,#97CE4C,#00B5CC,#EAFFD0,#97CE4C,#1F7A5A,#97CE4C)",
      boxShadow: "0 0 18px rgba(151,206,76,.6)",
      display: "grid",
      placeItems: "center",
      flex: "none",
    },
    inner: {
      width: 14,
      height: 14,
      borderRadius: "50%",
      background: "radial-gradient(circle,#EAFFD0,#97CE4C)",
    },
    text: "",
  },
  card: {
    box: {
      ...CARD_BOX,
      background: "linear-gradient(180deg,#0E2620,#081712)",
      border: "2px solid #97CE4C",
      borderRadius: "28px 10px 28px 10px",
      boxShadow: "0 0 0 1px rgba(151,206,76,.2), 0 0 28px rgba(151,206,76,.28)",
      color: "#EAFFD0",
    },
    well: {
      flex: 1,
      minHeight: 0,
      borderRadius: "22px 6px 22px 6px",
      overflow: "hidden",
      border: "1px solid rgba(151,206,76,.5)",
      background: "#0C1F19",
    },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    empty: { kind: "initials", box: {} },
    name: { fontFamily: SANS, fontWeight: 800, fontSize: 16, lineHeight: 1.1 },
    meta: { fontFamily: MONO, fontSize: 11, color: "#9DBF8A" },
    hover: {
      ...CARD_HOVER,
      mixBlendMode: "screen",
      background:
        "radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(151,206,76,.5) 0%, rgba(0,181,204,.18) 30%, transparent 55%)",
    },
  },
  motion: {
    duration: 700,
    easing: "cubic-bezier(.22,1.5,.36,1)",
    stagger: 55,
    order: [2, 0, 4, 1, 5, 3],
    hidden: () => "scale(.15) rotate(-30deg)",
    filterFrom: "blur(10px)",
    portal: "circle",
  },
  particle: {
    shape: "drop",
    colors: ["#97CE4C", "#00B5CC", "#F0E14A", "#EAFFD0"],
  },
};
