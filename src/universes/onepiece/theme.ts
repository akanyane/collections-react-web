import { CARD_BOX, CARD_HOVER, MONO, worldPhase } from "../shared";
import type { UniverseTheme } from "../types";

const RYE = "'Rye', serif";
const ZEN = "'Zen Antique', serif";
const INK = "#2A1A0E";

// Swing in from above, pinned at the top centre, and rest slightly askew.
const SWING = [-9, 7, -6, 8, -7, 6];
const REST = [-1.2, 0.8, -0.6, 1, -0.9, 0.7];

export const onePieceTheme: UniverseTheme = {
  id: "onepiece",
  name: "One Piece",
  api: "onepieceapi.com",
  tagline: "bounties in Berries · onepieceapi.com",
  color: {
    primary: "#B3261E",
    secondary: "#D9A441",
    accent: "#1F6F78",
    bg: "#E6D3AC",
    surface: "#F2E6C9",
    ink: INK,
    inkMuted: "#5E4630",
    onPrimary: "#FFF5E1",
  },
  type: {
    display: RYE,
    transform: "none",
    tracking: "0.02em",
    weight: 400,
    alt: ZEN,
    scale: 0.9,
  },
  backdrop:
    "repeating-conic-gradient(from 0deg at 82% 26%, rgba(42,26,14,.14) 0deg .35deg, transparent .35deg 11.25deg), radial-gradient(ellipse at 14% 88%, rgba(120,72,30,.28), transparent 45%), radial-gradient(ellipse at 92% 6%, rgba(120,72,30,.2), transparent 40%), radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(80,45,15,.38) 100%), #E6D3AC",
  planet: {
    size: 76,
    sphere:
      "linear-gradient(100deg, transparent 47%, rgba(179,38,30,.85) 47% 51%, transparent 51%), radial-gradient(circle at 64% 66%, #D8C285 0 6%, transparent 6.5%), radial-gradient(circle at 36% 44%, #D8C285 0 4%, transparent 4.5%), radial-gradient(circle at 30% 28%, #BDF0F0 0%, #3FB6C2 26%, #1F6F78 58%, #0B2E35 86%, #041417 100%)",
    glow: "rgba(63,182,194,.42)",
    ring: "#D9A441",
    orbit: { rx: 361, ry: 115, phase: worldPhase(4) },
  },
  emblem: {
    box: {
      width: 34,
      height: 34,
      borderRadius: "50%",
      background:
        "radial-gradient(circle at 35% 30%, #FFFFFF 0%, #F2E6C9 30%, #CDB98C 100%)",
      border: `2px solid ${INK}`,
      boxShadow: "0 0 0 2px #D9A441",
      display: "grid",
      placeItems: "center",
      flex: "none",
    },
    inner: {
      width: 4,
      height: 24,
      borderRadius: 2,
      background: `linear-gradient(#B3261E 50%, ${INK} 50%)`,
      transform: "rotate(35deg)",
    },
    text: "",
  },
  card: {
    box: {
      ...CARD_BOX,
      padding: "12px 12px 10px",
      alignItems: "center",
      textAlign: "center",
      background:
        "radial-gradient(ellipse at 20% 15%, rgba(120,72,30,.18), transparent 40%), radial-gradient(ellipse at 85% 90%, rgba(120,72,30,.24), transparent 45%), linear-gradient(180deg,#F3E5C4,#E3CC9B)",
      borderRadius: 2,
      boxShadow:
        "inset 0 0 0 1px rgba(42,26,14,.28), inset 0 0 28px rgba(120,72,30,.38), 0 18px 30px -14px rgba(0,0,0,.55)",
      color: INK,
    },
    kicker: {
      text: () => "WANTED",
      style: {
        fontFamily: RYE,
        fontSize: 28,
        lineHeight: 1,
        letterSpacing: ".06em",
        color: INK,
      },
    },
    well: {
      flex: 1,
      minHeight: 0,
      width: "100%",
      position: "relative",
      overflow: "hidden",
      border: `2px solid ${INK}`,
      background: "#E9D8B4",
    },
    // Tall full-body frames, so weight the crop to the face. Multiply turns
    // a manga panel's white paper into parchment and gives colour frames a
    // printed-ink feel: one treatment for both.
    img: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition: "50% 20%",
      filter: "sepia(.28) contrast(1.06) saturate(.9)",
      mixBlendMode: "multiply",
    },
    stamp: {
      text: (c) => (c.status === "Deceased" ? "DECEASED" : null),
      style: {
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: "translate(-50%,-50%) rotate(-14deg)",
        border: "3px solid #B3261E",
        color: "#B3261E",
        fontFamily: RYE,
        fontSize: 20,
        padding: "2px 10px",
        letterSpacing: ".06em",
        mixBlendMode: "multiply",
        opacity: 0.9,
        whiteSpace: "nowrap",
        pointerEvents: "none",
      },
    },
    name: {
      fontFamily: RYE,
      fontSize: 15,
      lineHeight: 1.1,
      textTransform: "uppercase",
    },
    meta: { fontFamily: RYE, fontSize: 14, color: INK },
    extra: { fontFamily: ZEN, fontSize: 12, color: "#5E4630" },
    empty: {
      kind: "kana",
      box: {
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        padding: "8px 6px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        fontFamily: ZEN,
        fontSize: 26,
        letterSpacing: ".12em",
        color: INK,
        background:
          "radial-gradient(ellipse at 50% 55%, rgba(42,26,14,.18), transparent 65%), repeating-linear-gradient(90deg, rgba(42,26,14,.05) 0 1px, transparent 1px 6px), #E9D8B4",
      },
      text: {
        writingMode: "vertical-rl",
        textOrientation: "upright",
        whiteSpace: "nowrap",
        lineHeight: 1,
        maxHeight: "100%",
        overflow: "hidden",
      },
      caption: {
        text: "NO PORTRAIT",
        style: {
          fontFamily: MONO,
          fontSize: 9,
          letterSpacing: ".24em",
          color: "#5E4630",
          writingMode: "vertical-rl",
          whiteSpace: "nowrap",
          wordBreak: "keep-all",
        },
      },
    },
    hover: {
      ...CARD_HOVER,
      mixBlendMode: "soft-light",
      background:
        "radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(255,226,160,.95) 0%, rgba(255,200,120,.4) 25%, transparent 55%)",
    },
  },
  motion: {
    // "Posted": one overshoot swing, pinned at the top.
    duration: 820,
    easing: "cubic-bezier(.34,1.9,.5,1)",
    stagger: 85,
    order: [1, 3, 0, 5, 2, 4],
    hidden: (i) => `translateY(-48px) rotate(${SWING[i % SWING.length]}deg)`,
    rest: (i) => `rotate(${REST[i % REST.length]}deg)`,
    transformOrigin: "50% 0%",
    portal: "tide",
    portalDuration: 950,
    portalEasing: "cubic-bezier(.45,0,.2,1)",
  },
  particle: {
    shape: "coin",
    colors: ["#D9A441", "#B3261E", "#F2E6C9", "#1F6F78"],
  },
};
