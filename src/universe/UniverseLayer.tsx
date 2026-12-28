import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Link, type Location, useNavigate } from "react-router";
import { readPortalOrigin } from "../lib/portal";
import { useViewport } from "../lib/useViewport";
import { useAppSelector } from "../redux/hooks";
import { useCharacters, useSectionTotals } from "../universes/hooks";
import { getSections, type Section } from "../universes/sections";
import { formatCount, MONO } from "../universes/shared";
import type { Universe } from "../universes/types";
import { Emblem, isLight, titleStyle } from "../universes/visuals";
import { CharacterGrid, gridStyle } from "./CharacterGrid";
import {
  arrivalMs,
  PORTAL_DELAY_MS,
  PortalFlash,
  portalClip,
  portalDuration,
  portalEase,
} from "./Portal";

const COMPACT_BREAKPOINT = 640;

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
  const arrival = viaPortal ? arrivalMs(theme) / 1000 : 0;
  // Cards that load before the portal is open wait for it; later ones enter right away.
  const [enterAt] = useState(() => performance.now() + arrival * 1000);

  const base = `/u/${theme.id}`;
  const collectionPath = `${base}/collection`;
  const showCollection = location.pathname === collectionPath;
  const sections = getSections(universe);
  const section =
    sections.find((s) => location.pathname === base + s.path) ?? sections[0];
  const params = new URLSearchParams(location.search);
  const page = Math.max(1, Number(params.get("page")) || 1);
  const query = params.get("q") ?? "";

  const totals = useSectionTotals(sections);
  const total = totals[section.key];
  const favourites = useAppSelector((state) => state.favourites);
  const collected = sections
    .map((s) => ({ section: s, characters: favourites[s.key] ?? [] }))
    .filter((group) => group.characters.length > 0);
  const collectedCount = collected.reduce((n, g) => n + g.characters.length, 0);

  useEffect(() => {
    document.title = `${theme.name} · Zukan`;
    return () => {
      document.title = "Zukan";
    };
  }, [theme.name]);

  const setSearch = (next: { page?: number; q?: string }) => {
    const search = new URLSearchParams();
    const q = next.q ?? query;
    const p = next.page ?? 1;
    if (q) search.set("q", q);
    if (p > 1) search.set("page", String(p));
    const qs = search.toString();
    navigate(`${base}${section.path}${qs ? `?${qs}` : ""}`, {
      replace: next.q !== undefined,
    });
    if (next.page !== undefined) scroller.current?.scrollTo({ top: 0 });
  };

  const clip = (open: boolean) => portalClip(theme, open, origin, height);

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
            delay: viaPortal ? PORTAL_DELAY_MS / 1000 : 0,
            duration: portalDuration(theme) / 1000,
            ease: portalEase(theme),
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

  // Translucent fill for buttons and inputs: dark over dark worlds, paper
  // over light ones (One Piece).
  const fill = isLight(theme.color.bg)
    ? `${theme.color.surface}B3`
    : "rgba(0,0,0,.25)";

  const pill: CSSProperties = {
    display: "inline-flex",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    padding: "0 18px",
    borderRadius: 999,
    border: "1px solid currentColor",
    background: fill,
    color: "inherit",
    cursor: "pointer",
    fontFamily: MONO,
    fontSize: 13,
    letterSpacing: ".08em",
    textDecoration: "none",
    whiteSpace: "nowrap",
    flex: "none",
  };

  const tab = (active: boolean): CSSProperties => ({
    ...pill,
    textTransform: "uppercase",
    fontSize: 12,
    letterSpacing: ".12em",
    background: active ? theme.color.primary : fill,
    color: active ? theme.color.onPrimary : theme.color.ink,
    borderColor: active ? theme.color.primary : theme.color.inkMuted,
  });

  return (
    <>
      {viaPortal && <PortalFlash theme={theme} origin={origin} />}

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
                {!compact && <span>{section.view.theme.api}</span>}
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
                style={{
                  ...titleStyle(
                    theme,
                    compact ? 60 : "clamp(72px, 10vw, 150px)",
                  ),
                  ...theme.titleFx,
                }}
              >
                {theme.name}
              </h2>
              <div style={muted}>
                {showCollection ? (
                  <>{collectedCount} collected</>
                ) : (
                  <>
                    {favourites[section.key]?.length ?? 0} of{" "}
                    {total === undefined ? "—" : formatCount(total)}{" "}
                    {section.path && `${section.noun} `}collected
                  </>
                )}{" "}
                · {section.view.theme.tagline}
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
                className="u-tabs"
                style={{
                  display: "flex",
                  gap: 8,
                  ...(compact
                    ? // Bleeds to the screen's edges, so it's clear it scrolls.
                      {
                        overflowX: "auto",
                        width: "calc(100% + 40px)",
                        margin: "0 -20px",
                        padding: "4px 20px",
                      }
                    : { flexWrap: "wrap" }),
                }}
              >
                {sections.map((s) => {
                  const active = !showCollection && s === section;
                  return (
                    <Link
                      key={s.id}
                      to={base + s.path}
                      aria-current={active ? "page" : undefined}
                      style={tab(active)}
                    >
                      {s.label}
                    </Link>
                  );
                })}
                <Link
                  to={collectionPath}
                  aria-current={showCollection ? "page" : undefined}
                  style={tab(showCollection)}
                >
                  Collection · {collectedCount}
                </Link>
              </nav>
              {!showCollection && (
                <input
                  type="search"
                  aria-label={`Search ${theme.name} ${section.noun}`}
                  placeholder={`Search ${section.noun}`}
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
              collectedCount ? (
                <CharacterGrid
                  key="collection"
                  groups={collected}
                  enterAt={enterAt}
                  reduce={reduce}
                  compact={compact}
                />
              ) : (
                <Message theme={universe.theme}>
                  Nothing collected here yet. Tap the heart on a card to add it
                  to your collection.
                  <Link to={base} style={{ ...pill, marginTop: 16 }}>
                    Browse characters
                  </Link>
                </Message>
              )
            ) : (
              <Characters
                key={section.id}
                section={section}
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
  section: Section;
  page: number;
  query: string;
  enterAt: number;
  reduce: boolean;
  compact: boolean;
  pill: CSSProperties;
  onPage: (page: number) => void;
}

const Characters = ({
  section,
  page,
  query,
  enterAt,
  reduce,
  compact,
  pill,
  onPage,
}: CharactersProps) => {
  const result = useCharacters(section.view, page - 1, query);
  const { theme } = section.view;

  if (result.status === "loading") {
    return <Skeleton section={section} compact={compact} />;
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
    return (
      <Message theme={theme}>
        No {section.noun} match “{query}”.
      </Message>
    );
  }

  return (
    <>
      <CharacterGrid
        key={`${page}-${query}`}
        groups={[{ section, characters }]}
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
  section,
  compact,
}: {
  section: Section;
  compact: boolean;
}) => (
  <div
    role="status"
    aria-label={`Loading ${section.noun}`}
    style={gridStyle(compact, section.wide)}
  >
    {Array.from({ length: compact ? 4 : 12 }, (_, i) => (
      <div
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        key={i}
        className="skeleton"
        style={{
          ...section.view.theme.card.box,
          animationDelay: `${i * 60}ms`,
        }}
      >
        <div style={section.view.theme.card.well} />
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
