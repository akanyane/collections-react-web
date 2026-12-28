import { type PointerEvent, useRef, useState } from "react";
import { Link } from "react-router";
import { SIGNALS, UNIVERSES } from "../universes/registry";
import { formatCount, HUB, MONO, SERIF } from "../universes/shared";
import { ProgressRing, sphereStyle, titleStyle } from "../universes/visuals";

export const MOBILE_STAGE = { width: 390, height: 844 };

// Bodies on the arc at the bottom, in this order around the curve.
const ARC_ORDER = [
  "ghibli",
  "pokemon",
  "onepiece",
  "rickmorty",
  "starwars",
  "digimon",
  "harrypotter",
];
const ARC = ARC_ORDER.map((id) => ({
  id,
  universe: UNIVERSES.find((u) => u.theme.id === id),
  signal: SIGNALS.find((s) => s.id === id),
})).filter((body) => body.universe || body.signal);

interface HubMobileProps {
  totals: Record<string, number>;
  collected: Record<string, number>;
  paused: boolean;
  reduce: boolean;
  onTravel: (universeId: string, planet: HTMLElement) => void;
  /** Favourites across every section of every world. */
  collectionSize: number;
  onOpenCollection: () => void;
}

export const HubMobile = ({
  totals,
  collected,
  paused,
  reduce,
  onTravel,
  collectionSize,
  onOpenCollection,
}: HubMobileProps) => {
  const [focus, setFocus] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const planetRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);

  const { theme } = UNIVERSES[focus];
  const total = totals[theme.id];
  const count = collected[theme.id] ?? 0;

  const go = (index: number) => {
    const next = (index + UNIVERSES.length) % UNIVERSES.length;
    if (next === focus) return;
    if (reduce) return setFocus(next);
    setSwapping(true);
    setTimeout(() => {
      setFocus(next);
      setSwapping(false);
    }, 170);
  };

  const onPointerDown = (e: PointerEvent) => {
    dragStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (dragStart.current === null || paused) return;
    const dx = e.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(dx) > 40) go(focus + (dx < 0 ? 1 : -1));
  };

  const roundButton = {
    width: 52,
    height: 52,
    flex: "none",
    borderRadius: "50%",
    border: "1px solid rgba(242,239,232,.22)",
    background: "transparent",
    color: HUB.ink,
    fontSize: 20,
    cursor: "pointer",
  } as const;

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      style={{
        position: "absolute",
        inset: 0,
        touchAction: "pan-y",
        userSelect: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          top: 58,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 32,
            color: HUB.ink,
          }}
        >
          Zukan{" "}
          <span
            lang="ja"
            style={{
              fontFamily: "'Zen Antique', serif",
              fontStyle: "normal",
              fontSize: 16,
              color: HUB.inkMuted,
            }}
          >
            図鑑
          </span>
        </h1>
        <Link
          to="/collection"
          onClick={onOpenCollection}
          draggable={false}
          style={{
            // Padding grows the tap area without moving the text.
            padding: "16px 12px",
            margin: "-16px -12px",
            fontFamily: MONO,
            fontSize: 12,
            color: HUB.inkSecondary,
            textDecoration: "none",
          }}
        >
          {collectionSize} collected →
        </Link>
      </div>

      <div
        ref={planetRef}
        style={{
          position: "absolute",
          left: 110,
          top: 182,
          width: 170,
          height: 170,
          transform: swapping ? "scale(.6) translateY(30px)" : "none",
          opacity: swapping ? 0 : 1,
          transition: swapping
            ? "transform 170ms ease-in, opacity 170ms ease-in"
            : "transform 520ms cubic-bezier(.34,1.56,.64,1), opacity 260ms ease",
        }}
      >
        <div style={sphereStyle(theme, 170)} />
        <ProgressRing
          box={206}
          radius={97}
          offset={18}
          color={theme.planet.ring}
          progress={total ? count / total : 0}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          top: 400,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          textAlign: "center",
        }}
        aria-live="polite"
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 11,
            letterSpacing: ".2em",
            textTransform: "uppercase",
            color: HUB.inkMuted,
          }}
        >
          World {focus + 1} of {UNIVERSES.length}
        </div>
        <h2
          style={{
            ...titleStyle(theme, 44),
            color: HUB.ink,
            opacity: swapping ? 0 : 1,
            transition: "opacity 200ms",
          }}
        >
          {theme.name}
        </h2>
        <div
          style={{ fontFamily: SERIF, fontSize: 22, color: HUB.inkSecondary }}
        >
          {count} / {total === undefined ? "—" : formatCount(total)} collected
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 24,
          right: 24,
          top: 560,
          display: "flex",
          gap: 10,
          alignItems: "center",
        }}
      >
        <button
          type="button"
          onClick={() => go(focus - 1)}
          aria-label="Previous universe"
          style={roundButton}
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() =>
            planetRef.current && onTravel(theme.id, planetRef.current)
          }
          style={{
            flex: 1,
            height: 52,
            borderRadius: 999,
            border: "none",
            background: HUB.ink,
            color: "#0C0C11",
            fontWeight: 700,
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          Enter universe
        </button>
        <button
          type="button"
          onClick={() => go(focus + 1)}
          aria-label="Next universe"
          style={roundButton}
        >
          ›
        </button>
      </div>

      <div
        style={{
          position: "absolute",
          left: -55,
          top: 685,
          width: 500,
          height: 300,
          borderRadius: "50%",
          border: "1px solid rgba(242,239,232,.14)",
        }}
      />

      {ARC.map(({ id, signal, universe }, i) => {
        const focusedAt = ARC.findIndex((b) => b.universe === UNIVERSES[focus]);
        const focused = i === focusedAt;
        const size = universe ? 40 : 14;
        const deg = (i - focusedAt) * 24;
        const a = (deg * Math.PI) / 180;
        const x = 195 + 250 * Math.sin(a);
        const y = 835 - 150 * Math.cos(a);
        const style = {
          position: "absolute",
          left: 0,
          top: 0,
          width: size,
          height: size,
          borderRadius: "50%",
          outline: focused ? `2px solid ${HUB.ink}` : "none",
          outlineOffset: 5,
          transform: `translate(${x - size / 2}px, ${y - size / 2}px) scale(${focused ? 1.2 : 1})`,
          opacity: Math.abs(deg) > 80 ? 0 : 1,
          transition: reduce
            ? "none"
            : "transform 520ms cubic-bezier(.2,.8,.2,1), opacity 300ms ease",
        } as const;

        if (universe) {
          const index = UNIVERSES.indexOf(universe);
          return (
            <button
              key={id}
              type="button"
              aria-label={`Focus ${universe.theme.name}`}
              onClick={() => go(index)}
              style={{
                ...style,
                ...sphereStyle(universe.theme, size),
                inset: "auto",
                border: "none",
                padding: 0,
                cursor: "pointer",
              }}
            />
          );
        }
        return (
          <div
            key={id}
            role="img"
            aria-label={`${signal?.name}, coming soon`}
            style={{ ...style, border: "1px dashed rgba(242,239,232,.45)" }}
          />
        );
      })}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 26,
          textAlign: "center",
          fontFamily: MONO,
          fontSize: 11,
          letterSpacing: ".16em",
          color: HUB.inkMuted,
        }}
      >
        SWIPE TO ORBIT
      </div>
    </div>
  );
};
