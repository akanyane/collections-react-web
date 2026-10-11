import { useAnimationFrame } from "motion/react";
import { type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { SIGNAL_ORBIT, SIGNALS, UNIVERSES } from "../universes/registry";
import { formatCount, HUB, MONO, SERIF } from "../universes/shared";
import { ProgressRing, sphereStyle } from "../universes/visuals";

// The hub is laid out on a 1440×900 stage that gets scaled to the viewport.
export const STAGE = { width: 1440, height: 900 };
const CX = 720;
const CY = 470;
const TAU = Math.PI * 2;

interface Orbit {
  rx: number;
  ry: number;
  rev: number;
  phase: number;
}

interface HubDesktopProps {
  totals: Record<string, number>;
  collected: Record<string, number>;
  /** Freezes the orbit while a universe is open on top of the hub. */
  paused: boolean;
  reduce: boolean;
  onTravel: (universeId: string, planet: HTMLElement) => void;
}

const ORBITS: Record<string, Orbit> = Object.fromEntries([
  ...UNIVERSES.map((u) => [u.theme.id, u.theme.planet.orbit]),
  ...SIGNALS.map((s) => [s.id, { ...SIGNAL_ORBIT, phase: s.phase }]),
]);

const RINGS = [
  { left: 420, top: 375, width: 600, height: 190, alpha: 0.1, dashed: false },
  { left: 250, top: 320, width: 940, height: 300, alpha: 0.08, dashed: false },
  { left: 120, top: 275, width: 1200, height: 390, alpha: 0.07, dashed: false },
  { left: 30, top: 220, width: 1380, height: 500, alpha: 0.07, dashed: true },
];

export const HubDesktop = ({
  totals,
  collected,
  paused,
  reduce,
  onTravel,
}: HubDesktopProps) => {
  const [hover, setHover] = useState<string | null>(null);
  const planets = useRef(new Map<string, HTMLElement>());
  const loop = useRef({ t: 0, speed: 1, scale: {} as Record<string, number> });
  const hoverRef = useRef(hover);
  hoverRef.current = hover;

  const step = (delta: number) => {
    const dt = Math.min(0.05, delta / 1000);
    const state = loop.current;
    const target = reduce || paused ? 0 : hoverRef.current ? 0.08 : 1;
    // Reduced motion freezes the orbit at its phase positions right away.
    state.speed = reduce
      ? 0
      : state.speed + (target - state.speed) * Math.min(1, dt * 4);
    state.t += dt * state.speed;

    for (const [id, el] of planets.current) {
      const orbit = ORBITS[id];
      const angle = orbit.phase + state.t * orbit.rev * TAU * 6;
      const x = CX + Math.cos(angle) * orbit.rx;
      const y = CY + Math.sin(angle) * orbit.ry;
      const depth = Math.sin(angle);

      const goal = hoverRef.current === id && !reduce ? 1.12 : 1;
      const current = state.scale[id] ?? 1;
      state.scale[id] = current + (goal - current) * Math.min(1, dt * 10);
      const scale = (0.72 + (0.38 * (depth + 1)) / 2) * state.scale[id];

      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`;
      el.style.zIndex = depth > 0 ? "30" : "5";
      const sphere = el.firstElementChild as HTMLElement | null;
      if (sphere) {
        sphere.style.filter =
          depth > 0 ? "none" : `brightness(${0.5 + 0.5 * (depth + 1)})`;
      }

      // Keep the label on the outer side of the planet, flip it near the
      // stage edges, and hide it while the planet crosses the core.
      const label = el.querySelector<HTMLElement>("[data-label]");
      if (label) {
        const right = x > 1180 || (x < CX && x > 260);
        const offset = `${el.offsetWidth + 26}px`;
        label.style.visibility =
          Math.abs(x - CX) < 300 && Math.abs(y - CY) < 110
            ? "hidden"
            : "visible";
        label.style.left = right ? "auto" : offset;
        label.style.right = right ? offset : "auto";
        label.style.textAlign = right ? "right" : "left";
        label.style.alignItems = right ? "flex-end" : "flex-start";
      }
    }
  };

  // One positioning pass before the first paint, then every frame.
  // biome-ignore lint/correctness/useExhaustiveDependencies: mount only
  useLayoutEffect(() => step(0), []);
  useAnimationFrame((_, delta) => step(delta));

  const register = (id: string) => (el: HTMLElement | null) => {
    if (el) planets.current.set(id, el);
    else planets.current.delete(id);
  };

  const hoverProps = (id: string) => ({
    onMouseEnter: () => setHover(id),
    onMouseLeave: () => setHover((h) => (h === id ? null : h)),
    onFocus: () => setHover(id),
    onBlur: () => setHover((h) => (h === id ? null : h)),
  });

  const totalCollected = Object.values(collected).reduce((a, b) => a + b, 0);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        fontFamily: "'Manrope', sans-serif",
      }}
    >
      {RINGS.map((ring) => (
        <div
          key={ring.width}
          style={{
            position: "absolute",
            left: ring.left,
            top: ring.top,
            width: ring.width,
            height: ring.height,
            borderRadius: "50%",
            border: `1px ${ring.dashed ? "dashed" : "solid"} rgba(242,239,232,${ring.alpha})`,
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          left: CX,
          top: CY,
          transform: "translate(-50%,-50%)",
          width: 520,
          height: 520,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(242,239,232,.09) 0%, rgba(242,239,232,.02) 40%, transparent 68%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: CX,
          top: CY,
          transform: "translate(-50%,-50%)",
          zIndex: 10,
          textAlign: "center",
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 12,
            letterSpacing: ".24em",
            textTransform: "uppercase",
            color: HUB.inkMuted,
          }}
        >
          Multiverse hub
        </div>
        <h1
          style={{
            margin: 0,
            fontFamily: SERIF,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 84,
            lineHeight: 0.9,
            color: HUB.ink,
          }}
        >
          Collections
        </h1>
        <div
          style={{ fontFamily: SERIF, fontSize: 22, color: HUB.inkSecondary }}
        >
          {totalCollected} characters collected across {UNIVERSES.length} worlds
        </div>
      </div>

      <div style={{ position: "absolute", inset: 0 }}>
        {UNIVERSES.map(({ theme }) => {
          const { id, name, planet } = theme;
          const size = planet.size;
          const total = totals[id];
          const count = collected[id] ?? 0;
          const on = hover === id;
          const travel = (el: HTMLElement) => {
            setHover(null);
            onTravel(id, el);
          };
          return (
            // biome-ignore lint/a11y/useSemanticElements: the planet is positioned by the orbit loop; a <button> would bring default styles we'd have to undo
            <div
              key={id}
              ref={register(id)}
              role="button"
              tabIndex={paused ? -1 : 0}
              aria-label={`${name}: ${count} of ${total === undefined ? "unknown" : formatCount(total)} collected. Enter universe.`}
              className="hub-planet"
              {...hoverProps(id)}
              onClick={(e) => travel(e.currentTarget)}
              onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  travel(e.currentTarget);
                }
              }}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: size,
                height: size,
                cursor: "pointer",
                willChange: "transform",
                borderRadius: "50%",
              }}
            >
              <div style={sphereStyle(theme, size)} />
              <ProgressRing
                box={size + 28}
                radius={size / 2 + 8}
                offset={14}
                color={planet.ring}
                progress={total ? count / total : 0}
              />
              <PlanetLabel
                left={size + 26}
                name={name}
                count={`${count} / ${total === undefined ? "—" : formatCount(total)}`}
                sub="collected"
                cta={
                  <div
                    style={{
                      fontFamily: MONO,
                      fontSize: 12,
                      color: planet.ring,
                      opacity: on ? 1 : 0,
                      transform: on && !reduce ? "none" : "translateY(-4px)",
                      transition: "opacity 160ms ease, transform 160ms ease",
                      marginTop: 4,
                    }}
                  >
                    Enter universe →
                  </div>
                }
              />
            </div>
          );
        })}

        {SIGNALS.map((signal) => {
          const on = hover === signal.id;
          return (
            <div
              key={signal.id}
              ref={register(signal.id)}
              role="img"
              aria-label={`${signal.name}: signal detected, coming soon`}
              onMouseEnter={() => setHover(signal.id)}
              onMouseLeave={() => setHover((h) => (h === signal.id ? null : h))}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: 22,
                height: 22,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  border: "1px dashed rgba(242,239,232,.45)",
                  background:
                    "radial-gradient(circle, rgba(242,239,232,.18), transparent 70%)",
                }}
              />
              <PlanetLabel
                left={48}
                name={signal.name}
                sub={on ? "signal detected · coming soon" : ""}
                dim={!on}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PlanetLabelProps {
  left: number;
  name: string;
  count?: string;
  sub: string;
  cta?: React.ReactNode;
  dim?: boolean;
}

const PlanetLabel = ({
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
      transform: "translateY(-50%)",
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
