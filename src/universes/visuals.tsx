import type { CSSProperties } from "react";
import type { UniverseTheme } from "./types";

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

export const titleStyle = (
  theme: UniverseTheme,
  fontSize: CSSProperties["fontSize"],
): CSSProperties => ({
  margin: 0,
  fontFamily: theme.type.display,
  fontSize,
  lineHeight: 0.9,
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
