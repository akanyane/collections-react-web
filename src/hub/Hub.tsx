import {
  motion,
  type TargetAndTransition,
  useAnimationFrame,
  useReducedMotion,
} from "motion/react";
import {
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, useNavigate } from "react-router";
import { type PortalOrigin, setPortalOrigin } from "../lib/portal";
import { useViewport } from "../lib/useViewport";
import { useAppSelector } from "../redux/hooks";
import {
  GALAXIES,
  type Galaxy,
  signalsOf,
  worldsOf,
} from "../universes/galaxies";
import { useSectionTotals } from "../universes/hooks";
import { SIGNALS, UNIVERSES } from "../universes/registry";
import { CHARACTER_SECTIONS } from "../universes/sections";
import { HUB, MONO } from "../universes/shared";
import { HubDesktop, STAGE } from "./HubDesktop";
import { HubMobile, MOBILE_STAGE } from "./HubMobile";
import { makeStars } from "./stars";

const MOBILE_BREAKPOINT = 768;
const TABLET_BREAKPOINT = 1100;
/** How much closer the background stars get inside a galaxy. */
const STAR_ZOOM = 1.25;

interface HubProps {
  /** The galaxy the camera is in, or null on the overview. */
  galaxy: Galaxy | null;
  /** True while a universe is open on top of the hub. */
  traveled: boolean;
}

export const Hub = ({ galaxy, traveled }: HubProps) => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const { width, height } = useViewport();
  // A tablet held upright is too narrow for the star map's small print.
  const mobile =
    width < MOBILE_BREAKPOINT || (width < TABLET_BREAKPOINT && height > width);
  const totals = useSectionTotals(CHARACTER_SECTIONS);
  const favourites = useAppSelector((state) => state.favourites);
  const collected = useMemo(
    () =>
      Object.fromEntries(
        UNIVERSES.map(({ theme }) => [
          theme.id,
          favourites[theme.id]?.length ?? 0,
        ]),
      ),
    [favourites],
  );

  // Every section counts here, not only characters.
  const collectionSize = Object.values(favourites).reduce(
    (sum, list) => sum + list.length,
    0,
  );

  const [origin, setOrigin] = useState<PortalOrigin>({
    x: width / 2,
    y: height / 2,
  });

  // Scale the design stage to fit the viewport.
  const stage = mobile ? MOBILE_STAGE : STAGE;
  const scale = Math.min(width / stage.width, height / stage.height);

  const starZoom = mobile ? 1 : STAR_ZOOM;
  const stars = useMemo(() => {
    // Laid out at their closest, so they're never scaled up and blurred.
    const w = width * starZoom + 60;
    const h = height * starZoom + 60;
    const count = Math.max(70, Math.round((190 * w * h) / (1500 * 960)));
    return makeStars(count, w, h, mobile ? 3 : 7);
  }, [width, height, mobile, starZoom]);

  // Cursor parallax on the starfield (±12px, eased).
  const starsRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, px: 0, py: 0 });
  useAnimationFrame(() => {
    const p = pointer.current;
    if (reduce || mobile || traveled) return;
    p.px += (p.x - p.px) * 0.05;
    p.py += (p.y - p.py) * 0.05;
    if (starsRef.current) {
      starsRef.current.style.transform = `translate(${p.px * -12}px, ${p.py * -12}px)`;
    }
  });
  const onMouseMove = (e: MouseEvent) => {
    pointer.current.x = (e.clientX / width) * 2 - 1;
    pointer.current.y = (e.clientY / height) * 2 - 1;
  };

  const travel = (universeId: string, planet: HTMLElement) => {
    const rect = planet.getBoundingClientRect();
    const point = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    setOrigin(point);
    setPortalOrigin(point);
    navigate(`/u/${universeId}`);
  };

  // The collection isn't on a planet, so dive straight ahead.
  const openCollection = () => setOrigin({ x: width / 2, y: height / 2 });

  // Once the universe fully covers the screen, stop drawing the hub (a
  // blurred, scaled full-screen layer) underneath it.
  const [covered, setCovered] = useState(traveled);
  if (covered && !traveled) setCovered(false);

  // Dive into the planet (and zoom back out on return). `transform` as a
  // string runs on the compositor; Motion's `scale` shorthand would not.
  const dive: TargetAndTransition = reduce
    ? { opacity: traveled ? 0.3 : 1, transition: { duration: 0.25 } }
    : traveled
      ? {
          transform: "scale(2.6)",
          filter: "blur(8px)",
          opacity: 0.15,
          transition: {
            transform: { duration: 1, ease: [0.6, 0, 0.35, 1] },
            filter: { duration: 0.9, ease: "easeIn" },
            opacity: { duration: 0.9, ease: "easeIn" },
          },
        }
      : {
          transform: "scale(1)",
          filter: "blur(0px)",
          opacity: 1,
          transition: {
            transform: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] },
            filter: { duration: 0.6, ease: "easeOut" },
            opacity: { duration: 0.6, ease: "easeOut" },
          },
        };

  // Moving the camera hides the link that was used, so hand the focus over.
  // This lives here, above both links: the router's Link re-attaches its ref on
  // every render, so only a parent can count on both being there. And it's a
  // layout effect because the browser drops the focus at the next frame.
  const backRef = useRef<HTMLAnchorElement>(null);
  const entrances = useRef(new Map<string, HTMLAnchorElement>());
  const previous = useRef(galaxy);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = galaxy;
    if (from === galaxy || traveled) return;
    const focused = document.activeElement;
    if (galaxy && focused === entrances.current.get(galaxy.id)) {
      backRef.current?.focus();
    } else if (!galaxy && from && focused === backRef.current) {
      entrances.current.get(from.id)?.focus();
    }
  }, [galaxy, traveled]);

  // Escape backs out of a galaxy.
  useEffect(() => {
    if (!galaxy || traveled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") navigate("/");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galaxy, traveled, navigate]);

  // What the legend counts: the whole hub, or the galaxy we're in.
  const worlds = galaxy ? worldsOf(galaxy).length : UNIVERSES.length;
  const signals = galaxy
    ? signalsOf(galaxy).length
    : SIGNALS.length + GALAXIES.filter((g) => !worldsOf(g).length).length;

  const shared = {
    galaxy,
    totals,
    collected,
    paused: traveled,
    reduce,
    onTravel: travel,
  };

  return (
    <div
      inert={traveled}
      aria-hidden={traveled}
      onMouseMove={onMouseMove}
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        visibility: covered ? "hidden" : "visible",
        background: mobile ? HUB.nebulaMobile : HUB.nebula,
        color: HUB.ink,
      }}
    >
      <motion.div
        initial={false}
        animate={dive}
        onAnimationComplete={() => {
          if (traveled) setCovered(true);
        }}
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: `${origin.x}px ${origin.y}px`,
          willChange: "transform, filter, opacity",
        }}
      >
        {GALAXIES.map((g) => (
          <div
            key={g.id}
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(ellipse 60% 55% at 50% 52%, ${g.colors[2]}2E, transparent 72%)`,
              opacity: !mobile && g === galaxy ? 1 : 0,
              transition: reduce ? "none" : "opacity 900ms ease",
              pointerEvents: "none",
            }}
          />
        ))}
        {/* The stars drift closer with the camera, but less than the galaxies. */}
        <div
          style={{
            position: "absolute",
            left: (width - width * starZoom) / 2,
            top: (height - height * starZoom) / 2,
            width: width * starZoom,
            height: height * starZoom,
            transform: `scale(${galaxy ? 1 : 1 / starZoom})`,
            transition: reduce
              ? "none"
              : "transform 1200ms cubic-bezier(.45,0,.15,1)",
            willChange: "transform",
          }}
        >
          <div
            ref={starsRef}
            style={{
              position: "absolute",
              inset: -30,
              willChange: "transform",
            }}
          >
            {stars.map((style, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stars are static and deterministic
              <div key={i} style={style} />
            ))}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: (width - stage.width * scale) / 2,
            top: (height - stage.height * scale) / 2,
            width: stage.width,
            height: stage.height,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        >
          {mobile ? (
            <HubMobile
              {...shared}
              collectionSize={collectionSize}
              onOpenCollection={openCollection}
            />
          ) : (
            <HubDesktop {...shared} entrances={entrances} />
          )}
        </div>
      </motion.div>

      {!mobile && (
        <>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 27,
              zIndex: 50,
              fontFamily: MONO,
              fontSize: 12,
              letterSpacing: ".2em",
              color: HUB.inkMuted,
              pointerEvents: "none",
              display: "flex",
              gap: 12,
              alignItems: "center",
              textTransform: "uppercase",
            }}
          >
            <img src="/favicon.svg" alt="" width={26} height={26} />
            Zukan / {galaxy?.name ?? "Hub"}
          </div>
          <Link
            ref={backRef}
            to="/"
            inert={!galaxy}
            style={{
              position: "absolute",
              left: "50%",
              bottom: 22,
              zIndex: 50,
              transform: "translateX(-50%)",
              display: "inline-flex",
              alignItems: "center",
              minHeight: 44,
              padding: "0 20px",
              borderRadius: 999,
              border: "1px solid rgba(242,239,232,.28)",
              background: "rgba(5,5,10,.6)",
              fontFamily: MONO,
              fontSize: 12,
              letterSpacing: ".12em",
              textTransform: "uppercase",
              color: HUB.ink,
              textDecoration: "none",
              opacity: galaxy ? 1 : 0,
              transition: reduce ? "none" : "opacity 300ms ease",
            }}
          >
            ← All galaxies
          </Link>
          <Link
            to="/collection"
            onClick={openCollection}
            style={{
              position: "absolute",
              right: 40,
              top: 18,
              zIndex: 50,
              display: "inline-flex",
              alignItems: "center",
              minHeight: 44,
              padding: "0 18px",
              borderRadius: 999,
              border: "1px solid rgba(242,239,232,.28)",
              fontFamily: MONO,
              fontSize: 12,
              letterSpacing: ".12em",
              color: HUB.ink,
              textDecoration: "none",
            }}
          >
            COLLECTION · {collectionSize} →
          </Link>
          <div
            style={{
              position: "absolute",
              left: 40,
              bottom: 32,
              zIndex: 50,
              display: "flex",
              gap: 24,
              fontFamily: MONO,
              fontSize: 12,
              color: HUB.inkMuted,
              pointerEvents: "none",
            }}
          >
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: HUB.ink,
                }}
              />
              {worlds} worlds charted
            </span>
            {signals > 0 && (
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    border: `1px dashed ${HUB.inkMuted}`,
                  }}
                />
                {signals} {signals === 1 ? "signal" : "signals"} detected
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
};
