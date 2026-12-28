import {
  motion,
  type TargetAndTransition,
  useAnimationFrame,
  useReducedMotion,
} from "motion/react";
import { type MouseEvent, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { type PortalOrigin, setPortalOrigin } from "../lib/portal";
import { useViewport } from "../lib/useViewport";
import { useAppSelector } from "../redux/hooks";
import { useSectionTotals } from "../universes/hooks";
import { SIGNALS, UNIVERSES } from "../universes/registry";
import { CHARACTER_SECTIONS } from "../universes/sections";
import { HUB, MONO } from "../universes/shared";
import { HubDesktop, STAGE } from "./HubDesktop";
import { HubMobile, MOBILE_STAGE } from "./HubMobile";
import { makeStars } from "./stars";

const MOBILE_BREAKPOINT = 768;

interface HubProps {
  /** True while a universe is open on top of the hub. */
  traveled: boolean;
}

export const Hub = ({ traveled }: HubProps) => {
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const { width, height } = useViewport();
  const mobile = width < MOBILE_BREAKPOINT;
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

  const stars = useMemo(() => {
    const area = (width + 60) * (height + 60);
    const count = Math.max(70, Math.round((190 * area) / (1500 * 960)));
    return makeStars(count, width + 60, height + 60, mobile ? 3 : 7);
  }, [width, height, mobile]);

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

  const shared = {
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
        <div
          ref={starsRef}
          style={{ position: "absolute", inset: -30, willChange: "transform" }}
        >
          {stars.map((style, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: stars are static and deterministic
            <div key={i} style={style} />
          ))}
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
            <HubDesktop {...shared} />
          )}
        </div>
      </motion.div>

      {!mobile && (
        <>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 32,
              zIndex: 50,
              fontFamily: MONO,
              fontSize: 12,
              letterSpacing: ".2em",
              color: HUB.inkMuted,
              pointerEvents: "none",
            }}
          >
            ZUKAN / HUB
          </div>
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
              {UNIVERSES.length} worlds charted
            </span>
            <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  border: `1px dashed ${HUB.inkMuted}`,
                }}
              />
              {SIGNALS.length} {SIGNALS.length === 1 ? "signal" : "signals"}{" "}
              detected
            </span>
          </div>
        </>
      )}
    </div>
  );
};
