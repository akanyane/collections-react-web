import type { CSSProperties } from "react";
import type { UniverseTheme } from "./types";

/** WCAG relative luminance of a #RRGGBB colour. */
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Whether a background colour is light (dark text goes on top). */
export const isLight = (hex: string) => luminance(hex) > 0.4;

export const sphereStyle = (
  theme: UniverseTheme,
  size: number,
): CSSProperties => ({
  position: "absolute",
  inset: 0,
  borderRadius: "50%",
  background: theme.planet.sphere,
  boxShadow: `inset ${-size * 0.16}px ${-size * 0.2}px ${size * 0.35}px rgba(0,0,0,.65), 0 0 ${size * 0.8}px ${theme.planet.glow}`,
});

/** The universe's display title, sized by its type scale (wide faces run smaller). */
export const titleStyle = (
  theme: UniverseTheme,
  size: number | string,
): CSSProperties => ({
  margin: 0,
  fontFamily: theme.type.display,
  fontSize:
    typeof size === "number"
      ? Math.round(size * (theme.type.scale ?? 1))
      : `calc(${size} * ${theme.type.scale ?? 1})`,
  lineHeight: 0.95,
  fontWeight: theme.type.weight,
  textTransform: theme.type.transform,
  letterSpacing: theme.type.tracking,
  color: theme.color.ink,
});

export const Emblem = ({ theme }: { theme: UniverseTheme }) => (
  <div style={theme.emblem.box} aria-hidden="true">
    <div style={theme.emblem.inner} />
    {theme.emblem.text}
  </div>
);

interface ProgressRingProps {
  /** Size of the box the ring is drawn in. */
  box: number;
  radius: number;
  color: string;
  /** 0–1 */
  progress: number;
  /** Offset of the box from the planet's top-left corner. */
  offset: number;
}

export const ProgressRing = ({
  box,
  radius,
  color,
  progress,
  offset,
}: ProgressRingProps) => {
  const c = box / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg
      width={box}
      height={box}
      viewBox={`0 0 ${box} ${box}`}
      aria-hidden="true"
      style={{
        position: "absolute",
        left: -offset,
        top: -offset,
        overflow: "visible",
        pointerEvents: "none",
      }}
    >
      <circle
        cx={c}
        cy={c}
        r={radius}
        fill="none"
        stroke="rgba(242,239,232,0.16)"
        strokeWidth={1.5}
      />
      <circle
        cx={c}
        cy={c}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={`${Math.max(0.001, circumference * progress)} ${circumference}`}
        transform={`rotate(-90 ${c} ${c})`}
      />
    </svg>
  );
};
