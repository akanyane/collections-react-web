import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, type ReactNode, useEffect, useState } from "react";
import { Link, type Location } from "react-router";
import { useViewport } from "../lib/useViewport";
import { useAppSelector } from "../redux/hooks";
import { CharacterGrid } from "../universe/CharacterGrid";
import { UNIVERSES } from "../universes/registry";
import { getSections } from "../universes/sections";
import { HUB, MONO, SERIF } from "../universes/shared";
import { sphereStyle } from "../universes/visuals";
import { BackupActions } from "./BackupActions";

const COMPACT_BREAKPOINT = 640;
const FADE_SECONDS = 0.45;

const PILL: CSSProperties = {
  display: "inline-flex",
  gap: 10,
  alignItems: "center",
  justifyContent: "center",
  minHeight: 44,
  padding: "0 18px",
  borderRadius: 999,
  border: "1px solid rgba(242,239,232,.28)",
  background: "rgba(0,0,0,.25)",
  color: HUB.ink,
  fontFamily: MONO,
  fontSize: 13,
  letterSpacing: ".08em",
  textDecoration: "none",
};

const countEntries = (groups: { characters: unknown[] }[]) =>
  groups.reduce((sum, g) => sum + g.characters.length, 0);

interface CollectionLayerProps {
  /** The location this layer was rendered for (kept while it animates out). */
  location: Location;
}

/** Favourites from every world on one page, each card in its own world's style. */
export const CollectionLayer = ({ location }: CollectionLayerProps) => {
  const reduce = useReducedMotion() ?? false;
  const compact = useViewport().width < COMPACT_BREAKPOINT;
  const favourites = useAppSelector((state) => state.favourites);
  const [enterAt] = useState(() => performance.now() + 250);

  const worlds = UNIVERSES.map((universe) => {
    const { theme } = universe;
    const groups = getSections(universe)
      .map((section) => ({
        section,
        characters: favourites[section.key] ?? [],
      }))
      .filter((group) => group.characters.length > 0);
    return { theme, groups, count: countEntries(groups) };
  }).filter((w) => w.count > 0);

  const params = new URLSearchParams(location.search);
  const filterUrl = (next: { world?: string; kind?: string }) => {
    const query = new URLSearchParams(
      Object.entries(next).filter(([, value]) => value),
    ).toString();
    return `/collection${query ? `?${query}` : ""}`;
  };

  // A filter with nothing collected (any more) falls back to showing it all.
  const world = worlds.find((w) => w.theme.id === params.get("world"));
  const inWorld = (world ? [world] : worlds).flatMap((w) => w.groups);
  const kinds = [
    ...new Map(inWorld.map((g) => [g.section.id, g.section.label])),
  ].map(([id, label]) => ({
    id,
    label,
    count: countEntries(inWorld.filter((g) => g.section.id === id)),
  }));
  const kind = kinds.find((k) => k.id === params.get("kind"));
  const shown = kind
    ? inWorld.filter((g) => g.section.id === kind.id)
    : inWorld;
  const total = countEntries(worlds.flatMap((w) => w.groups));

  useEffect(() => {
    document.title = "Collection · Zukan";
    return () => {
      document.title = "Zukan";
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduce ? 0.25 : FADE_SECONDS }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: compact ? HUB.nebulaMobile : HUB.nebula,
        color: HUB.ink,
      }}
    >
      <div style={{ position: "absolute", inset: 0, overflowY: "auto" }}>
        <main
          style={{
            padding: compact ? "58px 20px 40px" : "40px 72px 72px",
            maxWidth: 1600,
            margin: "0 auto",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
              justifyContent: "space-between",
            }}
          >
            <Link
              to="/"
              aria-label="Back to the hub"
              style={
                compact
                  ? { ...PILL, width: 44, padding: 0, fontSize: 18 }
                  : PILL
              }
            >
              ← {!compact && "Back to the hub"}
            </Link>
            <BackupActions pill={PILL} />
          </div>

          <h2
            style={{
              margin: compact ? "16px 0 0" : "56px 0 0",
              fontFamily: SERIF,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: compact ? 60 : "clamp(72px, 10vw, 150px)",
              lineHeight: 0.95,
            }}
          >
            Collection
          </h2>
          <p
            style={{
              margin: "14px 0 0",
              fontFamily: MONO,
              fontSize: 13,
              letterSpacing: ".04em",
              color: HUB.inkMuted,
            }}
          >
            {total} {total === 1 ? "entry" : "entries"} from {worlds.length}{" "}
            {worlds.length === 1 ? "world" : "worlds"}
          </p>

          {total > 0 ? (
            <>
              <nav
                aria-label="Filter by world"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  margin: compact ? "20px 0" : "40px 0 32px",
                  // The next row of filters sits right below.
                  ...(kinds.length > 1 && { marginBottom: 12 }),
                }}
              >
                <FilterLink to={filterUrl({ kind: kind?.id })} active={!world}>
                  All · {total}
                </FilterLink>
                {worlds.map(({ theme, count }) => (
                  <FilterLink
                    key={theme.id}
                    to={filterUrl({ world: theme.id, kind: kind?.id })}
                    active={world?.theme === theme}
                    colors={theme.color}
                  >
                    <span
                      aria-hidden="true"
                      style={{ position: "relative", width: 16, height: 16 }}
                    >
                      <span style={sphereStyle(theme, 16)} />
                    </span>
                    {theme.name} · {count}
                  </FilterLink>
                ))}
              </nav>
              {kinds.length > 1 && (
                <nav
                  aria-label="Filter by type"
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginBottom: compact ? 20 : 32,
                  }}
                >
                  <FilterLink
                    to={filterUrl({ world: world?.theme.id })}
                    active={!kind}
                  >
                    Everything
                  </FilterLink>
                  {kinds.map(({ id, label, count }) => (
                    <FilterLink
                      key={id}
                      to={filterUrl({ world: world?.theme.id, kind: id })}
                      active={kind?.id === id}
                    >
                      {label} · {count}
                    </FilterLink>
                  ))}
                </nav>
              )}
              <CharacterGrid
                key={`${world?.theme.id}-${kind?.id}`}
                groups={shown}
                enterAt={enterAt}
                reduce={reduce}
                compact={compact}
              />
            </>
          ) : (
            <div
              role="status"
              style={{
                maxWidth: 520,
                padding: "48px 0",
                fontSize: 18,
                lineHeight: 1.5,
              }}
            >
              <p style={{ margin: "0 0 16px" }}>
                Nothing collected yet. Travel to a world and tap the heart on a
                card to add it here.
              </p>
              <Link to="/" style={PILL}>
                Explore the worlds
              </Link>
            </div>
          )}
        </main>
      </div>
    </motion.div>
  );
};

interface FilterLinkProps {
  to: string;
  active: boolean;
  /** Colours when active (default: the hub's). */
  colors?: { primary: string; onPrimary: string };
  children: ReactNode;
}

const FilterLink = ({
  to,
  active,
  colors = { primary: HUB.ink, onPrimary: HUB.space },
  children,
}: FilterLinkProps) => (
  <Link
    to={to}
    replace
    aria-current={active ? "page" : undefined}
    style={{
      ...PILL,
      fontSize: 12,
      ...(active && {
        background: colors.primary,
        color: colors.onPrimary,
        border: `1px solid ${colors.primary}`,
      }),
    }}
  >
    {children}
  </Link>
);
