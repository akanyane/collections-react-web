import type { ReactNode } from "react";
import { HUB, MONO, SERIF } from "../universes/shared";

interface PlanetLabelProps {
  left: number;
  name: string;
  count?: string;
  sub: string;
  cta?: ReactNode;
  dim?: boolean;
}

/** Name and progress next to a planet. The hub's loop picks its side. */
export const PlanetLabel = ({
  left,
  name,
  count,
  sub,
  cta,
  dim,
}: PlanetLabelProps) => (
  <div
    data-label
    aria-hidden="true"
    style={{
      position: "absolute",
      left,
      top: "50%",
      visibility: "hidden",
      whiteSpace: "nowrap",
      pointerEvents: "none",
      display: "flex",
      flexDirection: "column",
      gap: 4,
      opacity: dim ? 0.6 : 1,
      transition: "opacity 200ms",
    }}
  >
    <div
      style={{
        fontFamily: MONO,
        fontSize: 12,
        letterSpacing: ".16em",
        textTransform: "uppercase",
        color: HUB.inkSecondary,
      }}
    >
      {name}
    </div>
    {count && (
      <div
        style={{
          fontFamily: SERIF,
          fontSize: 30,
          lineHeight: 1,
          color: HUB.ink,
        }}
      >
        {count}
      </div>
    )}
    <div style={{ fontFamily: MONO, fontSize: 11, color: HUB.inkMuted }}>
      {sub}
    </div>
    {cta}
  </div>
);
