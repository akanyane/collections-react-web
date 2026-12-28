import { useAnimationFrame } from "motion/react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router";
import {
  CHARTED,
  FLATNESS,
  GALAXIES,
  type Galaxy,
  type Orbit,
  signalOrbit,
  signalsOf,
  sumWorlds,
  worldOrbit,
  worldsOf,
} from "../universes/galaxies";
import { UNIVERSES } from "../universes/registry";
import { formatCount, HUB, MONO, SERIF } from "../universes/shared";
import type { UniverseTheme } from "../universes/types";
import { ProgressRing, sphereStyle } from "../universes/visuals";
import { GalaxyDust } from "./GalaxyDust";
import { PlanetLabel } from "./PlanetLabel";

// The hub is laid out on a 1440×900 stage that gets scaled to the viewport.
export const STAGE = { width: 1440, height: 900 };
const CX = 720;
const CY = 470;
const TAU = Math.PI * 2;

/** Radius of a galaxy's disc when the camera is inside it. */
const DISC = 640;
/** Seconds for the disc to turn once. */
const DISC_PERIOD = 260;
/** Size of the planets on the overview, relative to inside their galaxy. */
const MINIATURE = 0.6;
/** Stiffness of the camera (critically damped, so it never overshoots). */
const CAMERA = 5.6;

const LABEL_GAP = 24;
const CORE_MARGIN = 16;
const SIGNAL_SIZE = 22;

interface HubDesktopProps {
  /** The galaxy the camera is in, or null on the overview. */
  galaxy: Galaxy | null;
  totals: Record<string, number>;
  collected: Record<string, number>;
  /** Freezes the orbit while a universe is open on top of the hub. */
  paused: boolean;
  reduce: boolean;
  onTravel: (universeId: string, planet: HTMLElement) => void;
  /** Filled with the link into each galaxy, by galaxy id. */
  entrances: RefObject<Map<string, HTMLAnchorElement>>;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A value that eases to its target, and can change course midway. */
interface Spring {
  value: number;
  speed: number;
}

const settle = (s: Spring, target: number, dt: number, jump: boolean) => {
  if (jump) {
    s.value = target;
    s.speed = 0;
    return;
  }
  s.speed += (CAMERA * CAMERA * (target - s.value) - 2 * CAMERA * s.speed) * dt;
  s.value += s.speed * dt;
  // Land exactly, so a still camera stops writing to the DOM.
  const near = Math.max(1, Math.abs(target)) * 0.0004;
  if (Math.abs(target - s.value) < near && Math.abs(s.speed) < near * 4) {
    s.value = target;
    s.speed = 0;
  }
};

/** Where the camera looks (stage coordinates) and its zoom, as a logarithm. */
const cameraFor = (galaxy: Galaxy | null) =>
  galaxy
    ? {
        x: galaxy.place.x,
        y: galaxy.place.y,
        zoom: -Math.log(galaxy.place.scale),
      }
    : { x: CX, y: CY, zoom: 0 };

const spring = (value: number): Spring => ({ value, speed: 0 });

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const overlaps = (a: Rect, b: Rect) =>
  a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** Last values written to an element, to skip redundant writes. */
type Written = Record<string, string | undefined>;

interface Body {
  el: HTMLElement;
  galaxy: Galaxy;
  orbit: Orbit;
  size: number;
  /** Live worlds block other labels; signals don't. */
  live: boolean;
  shade: HTMLElement | null;
  label: HTMLElement | null;
  labelWidth: number;
  labelHeight: number;
  last: Written;
}

interface Disc {
  el: HTMLElement;
  dust: HTMLElement | null;
  last: Written;
}

type Side = "left" | "right";

interface Placed {
  id: string;
  body: Body;
  x: number;
  y: number;
  /** On-screen scale of the planet, and of its label's text. */
  scale: number;
  labelScale: number;
  /** Which way is out of its galaxy. */
  outer: Side;
  /** On-stage radius. */
  r: number;
}

const write = (
  target: { last: Written },
  el: HTMLElement | null,
  property: "transform" | "opacity" | "z-index" | "visibility" | "--hairline",
  value: string,
  key: string = property,
) => {
  if (!el || target.last[key] === value) return;
  target.last[key] = value;
  el.style.setProperty(property, value);
};

/** A galaxy as the camera sees it this frame. */
interface View {
  x: number;
  y: number;
  scale: number;
  /** Radians. */
  tilt: number;
  opacity: number;
}

/** Every body on the hub, with its galaxy and orbit. */
const WORLDS = GALAXIES.flatMap((galaxy) =>
  worldsOf(galaxy).map((universe, i, all) => ({
    universe,
    galaxy,
    orbit: worldOrbit(galaxy, i, all.length),
  })),
);
const GALAXY_SIGNALS = GALAXIES.flatMap((galaxy) =>
  signalsOf(galaxy).map((signal, i, all) => ({
    signal,
    galaxy,
    orbit: signalOrbit(i, all.length),
  })),
);

export const HubDesktop = ({
  galaxy,
  totals,
  collected,
  paused,
  reduce,
  onTravel,
  entrances,
}: HubDesktopProps) => {
  const [hover, setHover] = useState<string | null>(null);
  const [hoverGalaxy, setHoverGalaxy] = useState<string | null>(null);
  const bodies = useRef(new Map<string, Body>());
  const discs = useRef(new Map<string, Disc>());
  const coreRef = useRef<HTMLDivElement>(null);
  const core = useRef<Rect>({ x0: 0, x1: 0, y0: 0, y1: 0 });
  const [loop] = useState(() => {
    const camera = cameraFor(galaxy);
    return {
      t: 0,
      speed: 1,
      scale: {} as Record<string, number>,
      camera: {
        x: spring(camera.x),
        y: spring(camera.y),
        zoom: spring(camera.zoom),
      },
      /** 1 inside a galaxy, 0 on the overview. */
      inside: spring(galaxy ? 1 : 0),
      /** How much each galaxy is the one we're in. */
      focus: Object.fromEntries(
        GALAXIES.map((g) => [g.id, spring(g === galaxy ? 1 : 0)]),
      ),
    };
  });
  const latest = useRef({ hover, hoverGalaxy, galaxy });
  latest.current = { hover, hoverGalaxy, galaxy };

  const step = (delta: number) => {
    const dt = Math.min(0.05, delta / 1000);
    const { hover, hoverGalaxy, galaxy } = latest.current;
    const target = reduce || paused ? 0 : hover ? 0.08 : 1;
    // Reduced motion freezes the orbit at its phase positions right away.
    loop.speed = reduce
      ? 0
      : loop.speed + (target - loop.speed) * Math.min(1, dt * 4);
    loop.t += dt * loop.speed;

    const goal = cameraFor(galaxy);
    settle(loop.camera.x, goal.x, dt, reduce);
    settle(loop.camera.y, goal.y, dt, reduce);
    settle(loop.camera.zoom, goal.zoom, dt, reduce);
    settle(loop.inside, galaxy ? 1 : 0, dt, reduce);
    const zoom = Math.exp(loop.camera.zoom.value);
    const inside = loop.inside.value;

    const views: Record<string, View> = {};
    for (const g of GALAXIES) {
      const focus = loop.focus[g.id];
      settle(focus, g === galaxy ? 1 : 0, dt, reduce);
      const view: View = {
        x: CX + (g.place.x - loop.camera.x.value) * zoom,
        y: CY + (g.place.y - loop.camera.y.value) * zoom,
        scale: g.place.scale * zoom,
        tilt: ((g.place.tilt * Math.PI) / 180) * (1 - focus.value),
        // The others drift out of frame as we get closer to one.
        opacity: Math.max(0, focus.value, 1 - inside * 1.6),
      };
      views[g.id] = view;

      const disc = discs.current.get(g.id);
      if (!disc) continue;
      const charted = worldsOf(g).length > 0;
      // Inside, the dust steps back so the planets and text stand out.
      const presence = lerp(
        charted ? (hoverGalaxy === g.id ? 1 : 0.86) : 0.4,
        0.6,
        focus.value,
      );
      const opacity = view.opacity * presence;
      write(
        disc,
        disc.el,
        "transform",
        `translate(${view.x.toFixed(1)}px, ${view.y.toFixed(1)}px) rotate(${view.tilt.toFixed(4)}rad) scale(${view.scale.toFixed(4)})`,
      );
      write(disc, disc.el, "--hairline", `${(1 / view.scale).toFixed(2)}px`);
      write(disc, disc.el, "opacity", opacity.toFixed(3));
      write(disc, disc.el, "visibility", opacity < 0.01 ? "hidden" : "visible");
      write(
        disc,
        disc.dust,
        "transform",
        `scaleY(${FLATNESS}) rotate(${((loop.t * TAU) / DISC_PERIOD).toFixed(4)}rad)`,
        "dust",
      );
    }

    const base = lerp(MINIATURE, 1, inside);
    const placed: Placed[] = [];
    for (const [id, body] of bodies.current) {
      const { orbit } = body;
      const view = views[body.galaxy.id];
      const hovered = hover === id;
      const angle = orbit.phase + (loop.t * TAU) / orbit.period;
      const dx = Math.cos(angle) * orbit.rx * view.scale;
      const dy = Math.sin(angle) * orbit.ry * view.scale;
      const cos = Math.cos(view.tilt);
      const sin = Math.sin(view.tilt);
      const x = view.x + dx * cos - dy * sin;
      const y = view.y + dx * sin + dy * cos;
      const depth = Math.sin(angle);

      const goal = hovered && !reduce ? lerp(1.3, 1.12, inside) : 1;
      const current = loop.scale[id] ?? 1;
      loop.scale[id] = current + (goal - current) * Math.min(1, dt * 10);
      const labelScale = (0.72 + (0.38 * (depth + 1)) / 2) * loop.scale[id];
      const scale = labelScale * base;

      // Only touch the DOM when something actually changed, so a frozen
      // orbit (paused, reduced motion) costs nothing per frame.
      const { el } = body;
      write(
        body,
        el,
        "transform",
        `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`,
      );
      write(body, el, "opacity", view.opacity.toFixed(3));
      // Hidden also takes it out of the tab order.
      const gone = view.opacity < 0.01;
      write(body, el, "visibility", gone ? "hidden" : "visible");
      write(body, el, "z-index", hovered ? "40" : depth > 0 ? "30" : "5");
      // Behind the core, dim the sphere. An overlay's opacity is cheap to
      // change; a brightness() filter would repaint the planet every frame.
      const alpha = depth > 0 ? 0 : -0.5 * depth;
      write(body, body.shade, "opacity", alpha.toFixed(2), "shade");
      if (!gone) {
        const r = (body.size * scale) / 2;
        const outer = x >= view.x ? "right" : "left";
        placed.push({ id, body, x, y, scale, labelScale, outer, r });
      }
    }

    // Labels never overlap: later bodies (signals come last) yield. On the
    // overview there's only room for the hovered planet's.
    const shownLabels: Rect[] = [];
    for (const p of placed) {
      const hovered = hover === p.id;
      write(
        p.body,
        p.body.label,
        "transform",
        `translateY(-50%) scale(${(1 / base).toFixed(3)})`,
        "label",
      );
      const side =
        hovered || inside > 0.7
          ? pickSide(p, placed, shownLabels, hovered)
          : "hidden";
      showLabel(p.body, side);
    }
  };

  /**
   * The label goes on the planet's outer side (flipping at the stage edges or
   * when that side is blocked) and hides when it would cover the core text
   * or another world. A hovered or focused world always shows its label.
   */
  const pickSide = (
    p: Placed,
    placed: Placed[],
    shownLabels: Rect[],
    hovered: boolean,
  ): Side | "hidden" => {
    const { body, x, y, scale, labelScale, outer, r } = p;
    const w = body.labelWidth * labelScale;
    const h = body.labelHeight * labelScale;
    const reach = r + LABEL_GAP * scale;
    const y0 = y - h / 2;
    const y1 = y + h / 2;
    const rects = {
      left: { x0: x - reach - w, x1: x - reach, y0, y1 },
      right: { x0: x + reach, x1: x + reach + w, y0, y1 },
    };
    const onStage = (rect: Rect) => rect.x0 >= 0 && rect.x1 <= STAGE.width;
    const clear = (rect: Rect) =>
      !overlaps(rect, core.current) &&
      !shownLabels.some((l) => overlaps(rect, l)) &&
      !placed.some(
        (q) =>
          q !== p &&
          q.body.live &&
          overlaps(rect, {
            x0: q.x - q.r,
            x1: q.x + q.r,
            y0: q.y - q.r,
            y1: q.y + q.r,
          }),
      );

    const inner: Side = outer === "right" ? "left" : "right";
    const [first, second] = onStage(rects[outer])
      ? [outer, inner]
      : [inner, outer];
    const side =
      onStage(rects[first]) && clear(rects[first])
        ? first
        : onStage(rects[second]) && clear(rects[second])
          ? second
          : hovered
            ? first
            : "hidden";
    if (side !== "hidden") shownLabels.push(rects[side]);
    return side;
  };

  const showLabel = (body: Body, side: Side | "hidden") => {
    const { label, last } = body;
    if (!label || last.side === side) return;
    last.side = side;
    const offset = `${body.size + LABEL_GAP}px`;
    label.style.visibility = side === "hidden" ? "hidden" : "inherit";
    if (side === "hidden") return;
    label.style.left = side === "left" ? "auto" : offset;
    label.style.right = side === "left" ? offset : "auto";
    label.style.transformOrigin = side === "left" ? "100% 50%" : "0% 50%";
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
  }, [galaxy, totals, collected, hover]);
  useAnimationFrame((_, delta) => step(delta));

  // The camera moves away from whatever was hovered.
  const [previous, setPrevious] = useState(galaxy);
  if (previous !== galaxy) {
    setPrevious(galaxy);
    setHover(null);
    setHoverGalaxy(null);
  }

  const register =
    (id: string, parts: Pick<Body, "galaxy" | "orbit" | "size" | "live">) =>
    (el: HTMLElement | null) => {
      if (!el) {
        bodies.current.delete(id);
        return;
      }
      if (bodies.current.get(id)?.el === el) return;
      bodies.current.set(id, {
        ...parts,
        el,
        shade: el.querySelector<HTMLElement>("[data-shade]"),
        label: el.querySelector<HTMLElement>("[data-label]"),
        labelWidth: 0,
        labelHeight: 0,
        last: {},
      });
    };

  const registerDisc = (id: string) => (el: HTMLElement | null) => {
    if (!el) {
      discs.current.delete(id);
      return;
    }
    const dust = el.querySelector<HTMLElement>("canvas");
    discs.current.set(id, { el, dust, last: {} });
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
      {GALAXIES.map((g) => (
        <div
          key={g.id}
          ref={registerDisc(g.id)}
          aria-hidden="true"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            pointerEvents: "none",
            // No will-change: the orbit lines have to be redrawn as they
            // scale to stay sharp. The dust has its own layer.
          }}
        >
          <GalaxyDust
            galaxy={g}
            size={DISC * 2}
            style={{ willChange: "transform" }}
          />
          <svg
            width="1"
            height="1"
            aria-hidden="true"
            style={{ position: "absolute", overflow: "visible" }}
          >
            {worldsOf(g).map(({ theme }, i, all) => (
              <OrbitLine key={theme.id} orbit={worldOrbit(g, i, all.length)} />
            ))}
            {signalsOf(g).length > 0 && (
              <OrbitLine orbit={signalOrbit(0, 1)} dashed />
            )}
          </svg>
        </div>
      ))}

      <div
        style={{
          position: "absolute",
          left: CX,
          top: CY,
          transform: "translate(-50%,-50%)",
          width: 760,
          height: 420,
          borderRadius: "50%",
          // Keeps the text readable over the galaxy's bright centre.
          background:
            "radial-gradient(closest-side, rgba(5,5,10,.82) 0%, rgba(5,5,10,.6) 45%, transparent 100%)",
          opacity: galaxy ? 1 : 0,
          transition: reduce ? "none" : "opacity 700ms ease",
          pointerEvents: "none",
        }}
      />

      <CoreText
        ref={galaxy ? undefined : coreRef}
        shown={!galaxy}
        reduce={reduce}
        kicker={
          <>
            <span lang="ja" style={{ fontFamily: "'Zen Antique', serif" }}>
              図鑑
            </span>{" "}
            · Multiverse hub
          </>
        }
        title={<h1 style={CORE_TITLE}>Zukan</h1>}
        detail={`${totalCollected} characters collected across ${UNIVERSES.length} worlds`}
      />
      {CHARTED.map((g) => {
        const total = sumWorlds(g, totals);
        return (
          <CoreText
            key={g.id}
            ref={g === galaxy ? coreRef : undefined}
            shown={g === galaxy}
            reduce={reduce}
            kicker={`Galaxy · ${worldsOf(g).length} worlds`}
            title={<h2 style={CORE_TITLE}>{g.name}</h2>}
            detail={`${sumWorlds(g, collected) ?? 0} of ${total === undefined ? "—" : formatCount(total)} characters collected`}
          />
        );
      })}

      {GALAXIES.map((g) => (
        <GalaxyEntrance
          key={g.id}
          ref={(el) => {
            if (el) entrances.current.set(g.id, el);
            else entrances.current.delete(g.id);
          }}
          galaxy={g}
          open={!galaxy}
          reduce={reduce}
          hovered={hoverGalaxy === g.id}
          onHover={(on) =>
            setHoverGalaxy((h) => (on ? g.id : h === g.id ? null : h))
          }
          collected={sumWorlds(g, collected) ?? 0}
          total={sumWorlds(g, totals)}
        />
      ))}

      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {WORLDS.map(({ universe: { theme }, galaxy: home, orbit }) => (
          <Planet
            key={theme.id}
            ref={register(theme.id, {
              galaxy: home,
              orbit,
              size: theme.planet.size,
              live: true,
            })}
            theme={theme}
            count={collected[theme.id] ?? 0}
            total={totals[theme.id]}
            hovered={hover === theme.id}
            reduce={reduce}
            hoverProps={hoverProps(theme.id)}
            onTravel={(el) => {
              setHover(null);
              onTravel(theme.id, el);
            }}
          />
        ))}

        {GALAXY_SIGNALS.map(({ signal, galaxy: home, orbit }) => {
          const on = hover === signal.id;
          return (
            <div
              key={signal.id}
              ref={register(signal.id, {
                galaxy: home,
                orbit,
                size: SIGNAL_SIZE,
                live: false,
              })}
              role="img"
              aria-label={`${signal.name}: signal detected, coming soon`}
              onMouseEnter={() => setHover(signal.id)}
              onMouseLeave={() => setHover((h) => (h === signal.id ? null : h))}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: SIGNAL_SIZE,
                height: SIGNAL_SIZE,
                pointerEvents: "auto",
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
                left={SIGNAL_SIZE + LABEL_GAP}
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

const CORE_TITLE = {
  margin: 0,
  fontFamily: SERIF,
  fontStyle: "italic",
  fontWeight: 400,
  fontSize: 84,
  lineHeight: 0.9,
  color: HUB.ink,
  whiteSpace: "nowrap",
} as const;

interface CoreTextProps {
  ref?: React.Ref<HTMLDivElement>;
  shown: boolean;
  reduce: boolean;
  kicker: ReactNode;
  title: ReactNode;
  detail: string;
}

/** The text in the middle of the hub, or of the galaxy we're in. */
const CoreText = ({
  ref,
  shown,
  reduce,
  kicker,
  title,
  detail,
}: CoreTextProps) => (
  <div
    ref={ref}
    aria-hidden={!shown}
    style={{
      position: "absolute",
      left: CX,
      top: CY,
      transform: `translate(-50%,-50%) scale(${shown || reduce ? 1 : 0.86})`,
      zIndex: 10,
      textAlign: "center",
      pointerEvents: "none",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 10,
      opacity: shown ? 1 : 0,
      // Out quickly, in once the camera is most of the way there.
      transition: reduce
        ? "none"
        : shown
          ? "opacity 450ms ease 350ms, transform 800ms cubic-bezier(.2,.8,.2,1) 250ms"
          : "opacity 180ms ease, transform 400ms ease",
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
      {kicker}
    </div>
    {title}
    <div
      style={{
        fontFamily: SERIF,
        fontSize: 22,
        color: HUB.inkSecondary,
        whiteSpace: "nowrap",
      }}
    >
      {detail}
    </div>
  </div>
);

/** A hairline ellipse, as thin on the overview as it is up close. */
const OrbitLine = ({ orbit, dashed }: { orbit: Orbit; dashed?: boolean }) => (
  <ellipse
    rx={orbit.rx}
    ry={orbit.ry}
    fill="none"
    stroke="rgba(242,239,232,.2)"
    strokeDasharray={dashed ? "calc(var(--hairline) * 4)" : undefined}
    style={{ strokeWidth: "var(--hairline)" }}
  />
);

interface GalaxyEntranceProps {
  ref: React.Ref<HTMLAnchorElement>;
  galaxy: Galaxy;
  /** False once we're inside a galaxy. */
  open: boolean;
  reduce: boolean;
  hovered: boolean;
  onHover: (on: boolean) => void;
  collected: number;
  total: number | undefined;
}

/** A galaxy's name on the overview, and the area that takes you in. */
const GalaxyEntrance = ({
  ref,
  galaxy,
  open,
  reduce,
  hovered,
  onHover,
  collected,
  total,
}: GalaxyEntranceProps) => {
  const { id, name, place, colors } = galaxy;
  const worlds = worldsOf(galaxy).length;
  const width = DISC * 2 * place.scale;
  const height = width * FLATNESS;
  const count = total === undefined ? "—" : formatCount(total);
  const box = {
    position: "absolute",
    left: place.x - width / 2,
    top: place.y - height / 2 - 20,
    width,
    paddingTop: height + 46,
    zIndex: 2,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    textAlign: "center",
    textDecoration: "none",
    color: HUB.ink,
    borderRadius: 40,
    opacity: open ? 1 : 0,
    transition: reduce ? "none" : `opacity ${open ? 500 : 160}ms ease`,
    transitionDelay: open && !reduce ? "350ms" : "0ms",
  } as const;
  const small = {
    fontFamily: MONO,
    fontSize: 12,
    letterSpacing: ".08em",
    color: HUB.inkMuted,
  } as const;

  if (worlds === 0) {
    return (
      <div
        role="img"
        aria-label={`${name} galaxy: signal detected, coming soon`}
        style={{ ...box, paddingTop: height + 26, pointerEvents: "none" }}
      >
        <span
          style={{
            ...small,
            letterSpacing: ".16em",
            textTransform: "uppercase",
          }}
        >
          {name}
        </span>
        <span style={{ ...small, fontSize: 11 }}>signal detected</span>
      </div>
    );
  }

  return (
    <Link
      ref={ref}
      to={`/g/${id}`}
      inert={!open}
      draggable={false}
      aria-label={`${name} galaxy: ${worlds} worlds, ${collected} of ${count} characters collected. Enter galaxy.`}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      className="hub-galaxy"
      style={box}
    >
      <span
        style={{
          fontFamily: SERIF,
          fontStyle: "italic",
          fontSize: 40,
          lineHeight: 1,
        }}
      >
        {name}
      </span>
      <span style={small}>
        {worlds} worlds · {collected} / {count}
      </span>
      <span
        style={{
          ...small,
          color: colors[1],
          opacity: hovered ? 1 : 0,
          transform: hovered && !reduce ? "none" : "translateY(-4px)",
          transition: "opacity 160ms ease, transform 160ms ease",
        }}
      >
        Enter galaxy →
      </span>
    </Link>
  );
};

interface PlanetProps {
  ref: React.Ref<HTMLDivElement>;
  theme: UniverseTheme;
  count: number;
  total: number | undefined;
  hovered: boolean;
  reduce: boolean;
  hoverProps: {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onFocus: () => void;
    onBlur: () => void;
  };
  onTravel: (planet: HTMLElement) => void;
}

const Planet = ({
  ref,
  theme,
  count,
  total,
  hovered,
  reduce,
  hoverProps,
  onTravel,
}: PlanetProps) => {
  const { name, planet } = theme;
  const { size } = planet;
  return (
    // biome-ignore lint/a11y/useSemanticElements: the planet is positioned by the orbit loop; a <button> would bring default styles we'd have to undo
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-label={`${name}: ${count} of ${total === undefined ? "unknown" : formatCount(total)} collected. Enter universe.`}
      className="hub-planet"
      {...hoverProps}
      onClick={(e) => onTravel(e.currentTarget)}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onTravel(e.currentTarget);
        }
      }}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: size,
        height: size,
        cursor: "pointer",
        pointerEvents: "auto",
        willChange: "transform",
        borderRadius: "50%",
      }}
    >
      {/* Out to the progress ring, for a comfortable target when it's small. */}
      <div style={{ position: "absolute", inset: -14, borderRadius: "50%" }} />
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
              opacity: hovered ? 1 : 0,
              transform: hovered && !reduce ? "none" : "translateY(-4px)",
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
};
