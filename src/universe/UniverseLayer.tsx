import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Link, type Location, useNavigate } from "react-router";
import { coverRadius, readPortalOrigin } from "../lib/portal";
import { useViewport } from "../lib/useViewport";
import { useFavourites } from "../redux/hooks";
import { useCharacters, useUniverseTotals } from "../universes/hooks";
import { formatCount, MONO } from "../universes/shared";
import type { Universe } from "../universes/types";
import { Emblem, titleStyle } from "../universes/visuals";
import { CharacterGrid } from "./CharacterGrid";

const COMPACT_BREAKPOINT = 640;
const ARRIVAL_MS = 1050;

interface UniverseLayerProps {
  universe: Universe;
  /**
   * The location this layer was rendered for. AnimatePresence keeps the last
   * props while the layer animates out, so the content doesn't change under
   * the closing portal.
   */
  location: Location;
}

export const UniverseLayer = ({ universe, location }: UniverseLayerProps) => {
  const { theme } = universe;
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
  const { width, height } = useViewport();
  const compact = width < COMPACT_BREAKPOINT;
  const scroller = useRef<HTMLDivElement>(null);

  // Set when we arrived through a planet; null when the URL was opened directly.
  const [portal] = useState(readPortalOrigin);
  const origin = portal ?? { x: width / 2, y: height / 2 };
  const viaPortal = portal !== null && !reduce;
  // Header and cards wait for the portal to finish opening.
  const arrival = viaPortal ? ARRIVAL_MS / 1000 : 0;
  // Cards that load before the portal is open wait for it; later ones enter right away.
  const [enterAt] = useState(() => performance.now() + arrival * 1000);

  const base = `/u/${theme.id}`;
  const showCollection = location.pathname === `${base}/collection`;
  const params = new URLSearchParams(location.search);
  const page = Math.max(1, Number(params.get("page")) || 1);
  const query = params.get("q") ?? "";

  const totals = useUniverseTotals();
  const favourites = useFavourites(theme.id);
  const total = totals[theme.id];

  useEffect(() => {
    document.title = `${theme.name} · Collections`;
    return () => {
      document.title = "Collections";
    };
  }, [theme.name]);

  const setSearch = (next: { page?: number; q?: string }) => {
    const search = new URLSearchParams();
    const q = next.q ?? query;
    const p = next.page ?? 1;
    if (q) search.set("q", q);
    if (p > 1) search.set("page", String(p));
    const qs = search.toString();
    navigate(`${base}${qs ? `?${qs}` : ""}`, { replace: next.q !== undefined });
    if (next.page !== undefined) scroller.current?.scrollTo({ top: 0 });
  };

  const clip = (open: boolean) => {
    if (theme.motion.portal === "diagonal") {
      return open
        ? "polygon(-30% 0%, 160% 0%, 130% 100%, -60% 100%)"
        : "polygon(-30% 0%, -30% 0%, -60% 100%, -60% 100%)";
    }
    return `circle(${open ? coverRadius() : 0}px at ${origin.x}px ${origin.y}px)`;
  };

  const overlay = reduce
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.25 } },
        exit: { opacity: 0, transition: { duration: 0.25 } },
      }
    : {
        initial: { clipPath: clip(false) },
        animate: {
          clipPath: clip(true),
          transition: {
            delay: viaPortal ? 0.38 : 0,
            duration: 0.75,
            ease: [0.7, 0, 0.15, 1] as const,
          },
        },
        exit: {
          clipPath: clip(false),
          transition: { duration: 0.65, ease: [0.5, 0, 0.2, 1] as const },
        },
      };

  const muted: CSSProperties = {
    fontFamily: MONO,
    fontSize: 13,
    color: theme.color.inkMuted,
    letterSpacing: ".04em",
  };

  const pill: CSSProperties = {
    display: "inline-flex",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    padding: "0 18px",
    borderRadius: 999,
    border: "1px solid currentColor",
    background: "rgba(0,0,0,.25)",
    color: "inherit",
    cursor: "pointer",
    fontFamily: MONO,
    fontSize: 13,
    letterSpacing: ".08em",
    textDecoration: "none",
  };

  const tab = (active: boolean): CSSProperties => ({
    ...pill,
    textTransform: "uppercase",
    fontSize: 12,
    letterSpacing: ".12em",
    background: active ? theme.color.primary : "rgba(0,0,0,.25)",
    color: active ? theme.color.onPrimary : theme.color.ink,
    borderColor: active ? theme.color.primary : theme.color.inkMuted,
  });

  return (
    <>
      {viaPortal && (
        <motion.div
          aria-hidden="true"
          initial={{ transform: "scale(0)", opacity: 0 }}
          animate={{
            transform: ["scale(0)", "scale(1.4)", "scale(34)"],
            opacity: [0, 1, 1, 0],
            transition: {
              transform: {
                duration: 1.28,
                times: [0, 0.297, 1],
                ease: [
                  [0.2, 0.8, 0.2, 1],
                  [0.3, 0.6, 0.2, 1],
                ],
              },
              opacity: { duration: 1.28, times: [0, 0.156, 0.297, 1] },
            },
          }}
          exit={{ opacity: 0, transition: { duration: 0 } }}
          style={{
            position: "fixed",
            left: origin.x - 30,
            top: origin.y - 30,
            width: 60,
            height: 60,
            borderRadius: "50%",
            border: `2px solid ${theme.planet.ring}`,
            boxShadow: `0 0 40px ${theme.planet.ring}, inset 0 0 24px ${theme.planet.ring}`,
            zIndex: 90,
            pointerEvents: "none",
            willChange: "transform, opacity",
          }}
        />
      )}

      {/* The portal layer itself doesn't scroll, so its backdrop is painted
          once; the content scrolls inside it. */}
      <motion.div
        data-universe={theme.id}
        {...overlay}
        style={
          {
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: theme.backdrop,
            color: theme.color.ink,
            willChange: reduce ? "opacity" : "clip-path",
            "--u-ink-muted": theme.color.inkMuted,
          } as CSSProperties
        }
      >
        <div
          ref={scroller}
          style={{ position: "absolute", inset: 0, overflowY: "auto" }}
        >
          <motion.main
            initial={{ opacity: 0, transform: "translateY(16px)" }}
            animate={{
              opacity: 1,
              transform: "translateY(0px)",
              transition: {
                opacity: { duration: 0.4, delay: arrival },
                transform: {
                  duration: 0.6,
                  ease: [0.2, 0.8, 0.2, 1],
                  delay: arrival,
                },
              },
            }}
            style={{
              padding: compact ? "58px 20px 40px" : "40px 72px 72px",
              display: "flex",
              flexDirection: "column",
              gap: compact ? 12 : 0,
              maxWidth: 1600,
              margin: "0 auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Link
                to="/"
                aria-label="Back to the hub"
                style={
                  compact
                    ? { ...pill, width: 44, padding: 0, fontSize: 18 }
                    : pill
                }
              >
                ← {!compact && "Back to the hub"}
              </Link>
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  fontFamily: MONO,
                  fontSize: 12,
                  letterSpacing: ".14em",
                  textTransform: "uppercase",
                }}
              >
                <Emblem theme={theme} />
                {!compact && <span>{theme.api}</span>}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
                marginTop: compact ? 0 : 56,
              }}
            >
              <h2
                style={titleStyle(
                  theme,
                  compact ? 60 : "clamp(72px, 10vw, 150px)",
                )}
              >
                {theme.name}
              </h2>
              <div style={muted}>
                {favourites.length} of{" "}
                {total === undefined ? "—" : formatCount(total)} collected ·{" "}
                {theme.tagline}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: compact ? 8 : 40,
                marginBottom: compact ? 4 : 32,
              }}
            >
              <nav
                aria-label="Universe sections"
                style={{ display: "flex", gap: 8 }}
              >
                <Link
                  to={base}
                  aria-current={showCollection ? undefined : "page"}
                  style={tab(!showCollection)}
                >
                  Characters
                </Link>
                <Link
                  to={`${base}/collection`}
                  aria-current={showCollection ? "page" : undefined}
                  style={tab(showCollection)}
                >
                  Collection · {favourites.length}
                </Link>
              </nav>
              {!showCollection && (
                <input
                  type="search"
                  aria-label={`Search ${theme.name} characters`}
                  placeholder="Search characters"
                  className="u-input"
                  value={query}
                  onChange={(e) => setSearch({ q: e.target.value })}
                  style={{
                    ...pill,
                    cursor: "text",
                    width: compact ? "100%" : 300,
                    borderColor: theme.color.inkMuted,
                    outline: "none",
                  }}
                />
              )}
            </div>

            {showCollection ? (
              favourites.length ? (
                <CharacterGrid
                  key="collection"
                  universe={universe}
                  characters={favourites}
                  enterAt={enterAt}
                  reduce={reduce}
                  compact={compact}
                />
              ) : (
                <Message theme={universe.theme}>
                  Nothing collected here yet. Tap the heart on a character to
                  add it to your collection.
                  <Link to={base} style={{ ...pill, marginTop: 16 }}>
                    Browse characters
                  </Link>
                </Message>
              )
            ) : (
              <Characters
                universe={universe}
                page={page}
                query={query}
                enterAt={enterAt}
                reduce={reduce}
                compact={compact}
                pill={pill}
                onPage={(p) => setSearch({ page: p })}
              />
            )}
          </motion.main>
        </div>
      </motion.div>
    </>
  );
};

interface CharactersProps {
  universe: Universe;
  page: number;
  query: string;
  enterAt: number;
  reduce: boolean;
  compact: boolean;
  pill: CSSProperties;
  onPage: (page: number) => void;
}

const Characters = ({
  universe,
  page,
  query,
  enterAt,
  reduce,
  compact,
  pill,
  onPage,
}: CharactersProps) => {
  const result = useCharacters(universe, page - 1, query);
  const { theme } = universe;

  if (result.status === "loading") {
    return <Skeleton universe={universe} compact={compact} />;
  }
  if (result.status === "error") {
    return (
      <Message theme={theme}>
        {result.error}
        <button
          type="button"
          onClick={result.retry}
          style={{ ...pill, marginTop: 16 }}
        >
          Try again
        </button>
      </Message>
    );
  }

  const { characters, pages } = result.data;
  if (!characters.length) {
    return <Message theme={theme}>No characters match “{query}”.</Message>;
  }

  return (
    <>
      <CharacterGrid
        key={`${page}-${query}`}
        universe={universe}
        characters={characters}
        enterAt={enterAt}
        reduce={reduce}
        compact={compact}
      />
      <nav
        aria-label="Pagination"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 16,
          marginTop: 40,
        }}
      >
        <button
          type="button"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          style={{ ...pill, opacity: page <= 1 ? 0.4 : 1 }}
        >
          ← Previous
        </button>
        <span
          style={{
            fontFamily: MONO,
            fontSize: 13,
            color: theme.color.inkMuted,
          }}
        >
          {page} / {pages}
        </span>
        <button
          type="button"
          onClick={() => onPage(page + 1)}
          disabled={page >= pages}
          style={{ ...pill, opacity: page >= pages ? 0.4 : 1 }}
        >
          Next →
        </button>
      </nav>
    </>
  );
};

const Skeleton = ({
  universe,
  compact,
}: {
  universe: Universe;
  compact: boolean;
}) => (
  <div
    role="status"
    aria-label="Loading characters"
    style={{
      display: "grid",
      gridTemplateColumns: compact
        ? "repeat(2, minmax(0, 1fr))"
        : "repeat(auto-fill, minmax(190px, 1fr))",
      gridAutoRows: compact ? 228 : 300,
      gap: compact ? 14 : 24,
    }}
  >
    {Array.from({ length: compact ? 4 : 12 }, (_, i) => (
      <div
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        key={i}
        className="skeleton"
        style={{
          ...universe.theme.card.box,
          animationDelay: `${i * 60}ms`,
        }}
      >
        <div style={universe.theme.card.well} />
      </div>
    ))}
  </div>
);

const Message = ({
  theme,
  children,
}: {
  theme: Universe["theme"];
  children: React.ReactNode;
}) => (
  <div
    role="status"
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-start",
      maxWidth: 520,
      padding: "48px 0",
      fontSize: 18,
      lineHeight: 1.5,
      color: theme.color.ink,
    }}
  >
    {children}
  </div>
);
