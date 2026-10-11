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

const LABEL_GAP = 26;
const CORE_MARGIN = 16;

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const overlaps = (a: Rect, b: Rect) =>
  a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

interface Body {
  el: HTMLElement;
  size: number;
  shade: HTMLElement | null;
  label: HTMLElement | null;
  labelWidth: number;
  labelHeight: number;
  /** Last values written to the DOM, to skip redundant writes. */
  last: Record<string, string | undefined>;
}

const write = (
  body: Body,
  key: string,
  value: string,
  target: HTMLElement = body.el,
  property: string = key,
) => {
  if (body.last[key] === value) return;
  body.last[key] = value;
  target.style.setProperty(
    property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
    value,
  );
};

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
  const bodies = useRef(new Map<string, Body>());
  const coreRef = useRef<HTMLDivElement>(null);
  const core = useRef<Rect>({ x0: 0, x1: 0, y0: 0, y1: 0 });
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

    for (const [id, body] of bodies.current) {
      const orbit = ORBITS[id];
      const angle = orbit.phase + state.t * orbit.rev * TAU * 6;
      const x = CX + Math.cos(angle) * orbit.rx;
      const y = CY + Math.sin(angle) * orbit.ry;
      const depth = Math.sin(angle);

      const goal = hoverRef.current === id && !reduce ? 1.12 : 1;
      const current = state.scale[id] ?? 1;
      state.scale[id] = current + (goal - current) * Math.min(1, dt * 10);
      const scale = (0.72 + (0.38 * (depth + 1)) / 2) * state.scale[id];

      // Only touch the DOM when something actually changed, so a frozen
      // orbit (paused, reduced motion) costs nothing per frame.
      write(
        body,
        "transform",
        `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`,
      );
      write(body, "zIndex", depth > 0 ? "30" : "5");
      // Behind the core, dim the sphere. An overlay's opacity is cheap to
      // change; a brightness() filter would repaint the planet every frame.
      if (body.shade) {
        const alpha = depth > 0 ? 0 : -0.5 * depth;
        write(body, "shade", alpha.toFixed(2), body.shade, "opacity");
      }
      if (body.label) placeLabel(body, x, y, scale);
    }
  };

  /** Puts the label on the planet's outer side, flips it when it would cover the core, hides it if both sides would. */
  const placeLabel = (body: Body, x: number, y: number, scale: number) => {
    const { size, labelWidth: w, labelHeight: h } = body;
    const reach = (size / 2 + LABEL_GAP) * scale;
    const y0 = y - (h * scale) / 2;
    const y1 = y + (h * scale) / 2;
    const left: Rect = { x0: x - reach - w * scale, x1: x - reach, y0, y1 };
    const right: Rect = { x0: x + reach, x1: x + reach + w * scale, y0, y1 };
    const fits = (r: Rect) =>
      r.x0 >= 0 && r.x1 <= STAGE.width && !overlaps(r, core.current);

    const preferLeft = x > 1180 || (x < CX && x > 260);
    const [first, second] = preferLeft
      ? (["left", "right"] as const)
      : (["right", "left"] as const);
    const rects = { left, right };
    const side = fits(rects[first])
      ? first
      : fits(rects[second])
        ? second
        : "hidden";

    if (body.last.side === side) return;
    body.last.side = side;
    const label = body.label as HTMLElement;
    const offset = `${size + LABEL_GAP}px`;
    label.style.visibility = side === "hidden" ? "hidden" : "visible";
    if (side === "hidden") return;
    label.style.left = side === "left" ? "auto" : offset;
    label.style.right = side === "left" ? offset : "auto";
    label.style.textAlign = side === "left" ? "right" : "left";
    label.style.alignItems = side === "left" ? "flex-end" : "flex-start";
  };

  // Measure the core and the labels outside the frame loop (no layout reads
  // per frame), then do one positioning pass before the first paint.
  // biome-ignore lint/correctness/useExhaustiveDependencies: labels change size when the counts change
  useLayoutEffect(() => {
    const el = coreRef.current;
    if (el) {
      const w = el.offsetWidth / 2 + CORE_MARGIN;
      const h = el.offsetHeight / 2 + CORE_MARGIN;
      core.current = { x0: CX - w, x1: CX + w, y0: CY - h, y1: CY + h };
    }
    for (const body of bodies.current.values()) {
      body.labelWidth = body.label?.offsetWidth ?? 0;
      body.labelHeight = body.label?.offsetHeight ?? 0;
      body.last.side = undefined;
    }
    step(0);
  }, [totals, collected, hover]);
  useAnimationFrame((_, delta) => step(delta));

  const register = (id: string, size: number) => (el: HTMLElement | null) => {
    if (!el) {
      bodies.current.delete(id);
      return;
    }
    const existing = bodies.current.get(id);
    if (existing?.el === el) return;
    bodies.current.set(id, {
      el,
      size,
      shade: el.querySelector<HTMLElement>("[data-shade]"),
      label: el.querySelector<HTMLElement>("[data-label]"),
      labelWidth: 0,
      labelHeight: 0,
      last: {},
    });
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
        ref={coreRef}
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
              ref={register(id, size)}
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
              <div
                data-shade
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: "#000",
                  opacity: 0,
                  pointerEvents: "none",
                }}
              />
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
              ref={register(signal.id, 22)}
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
                left={22 + LABEL_GAP}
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
