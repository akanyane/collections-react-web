import { type CSSProperties, useLayoutEffect, useRef } from "react";
import type { Galaxy } from "../universes/galaxies";
import { rng } from "./stars";

const TAU = Math.PI * 2;
/** Canvas pixels per CSS pixel: gas is soft, so it can be a bit coarse. */
const RESOLUTION = 0.75;
/** How far the arms wind, in turns. */
const TURNS = 0.95;

/** Paints a spiral galaxy seen from above. Deterministic per galaxy. */
const paint = (canvas: HTMLCanvasElement, galaxy: Galaxy) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const radius = canvas.width / 2;
  const [core, arm, rim] = galaxy.colors;
  const random = rng(galaxy.seed);
  // Roughly normal, between -1 and 1.
  const spread = () => (random() + random() + random() + random()) / 2 - 1;

  /** A point on one of the arms, `t` of the way out (0–1). */
  const onArm = (t: number, scatter: number) => {
    const start = Math.floor(random() * galaxy.arms) * (TAU / galaxy.arms);
    // Trailing arms: they wind against the direction of rotation.
    const angle = start - TAU * TURNS * t ** 0.7;
    const wobble = radius * scatter * (0.35 + t);
    return {
      x: radius + Math.cos(angle) * radius * 0.86 * t + spread() * wobble,
      y: radius + Math.sin(angle) * radius * 0.86 * t + spread() * wobble,
    };
  };
  const glow = (x: number, y: number, r: number, color: string) => {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, r);
    fill.addColorStop(0, color);
    fill.addColorStop(1, `${color}00`);
    ctx.fillStyle = fill;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // "screen" brightens like light does, without clipping to flat white.
  ctx.globalCompositeOperation = "screen";

  // A faint haze ties the arms together into a disc.
  ctx.globalAlpha = 0.22;
  glow(radius, radius, radius * 0.98, rim);
  ctx.globalAlpha = 0.3;
  glow(radius, radius, radius * 0.6, arm);

  // Gas along the arms.
  for (let i = 0; i < 520; i++) {
    const t = random();
    const { x, y } = onArm(t, 0.08);
    ctx.globalAlpha = 0.13 * (1 - t * 0.55);
    glow(x, y, radius * (0.05 + random() * 0.1), t < 0.5 ? arm : rim);
  }

  // Stars, denser towards the middle.
  const size = radius / 560;
  for (let i = 0; i < 5200; i++) {
    const t = random() ** 0.85;
    const { x, y } = onArm(t, random() > 0.75 ? 0.3 : 0.12);
    const bright = random() > 0.97;
    ctx.globalAlpha = (bright ? 1 : 0.25 + random() * 0.5) * (1 - t * 0.5);
    ctx.fillStyle = bright || t < 0.2 || random() > 0.7 ? core : arm;
    ctx.beginPath();
    ctx.arc(x, y, (bright ? 1.4 : 0.6 + random() * 0.5) * size, 0, TAU);
    ctx.fill();
  }

  // The bulge.
  ctx.globalAlpha = 0.55;
  glow(radius, radius, radius * 0.3, arm);
  ctx.globalAlpha = 0.8;
  glow(radius, radius, radius * 0.2, core);
  ctx.globalAlpha = 0.9;
  glow(radius, radius, radius * 0.07, "#FFFFFF");
};

interface GalaxyDustProps {
  galaxy: Galaxy;
  /** Diameter, in CSS pixels. */
  size: number;
  style?: CSSProperties;
}

/** A galaxy's stars and gas, centred on its parent's origin. */
export const GalaxyDust = ({ galaxy, size, style }: GalaxyDustProps) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (canvas.current) paint(canvas.current, galaxy);
  }, [galaxy]);

  return (
    <canvas
      ref={canvas}
      width={size * RESOLUTION}
      height={size * RESOLUTION}
      style={{
        position: "absolute",
        left: -size / 2,
        top: -size / 2,
        width: size,
        height: size,
        maxWidth: "none",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
};
