import { SIGNALS, UNIVERSES } from "./registry";
import type { Universe } from "./types";

export type GalaxyId = "anime" | "film-tv" | "games";

export interface Galaxy {
  id: GalaxyId;
  name: string;
  /** Centre, bright arms and outer rim. */
  colors: [core: string, arm: string, rim: string];
  arms: number;
  seed: number;
  /** Angle of its first world, in radians. */
  phase: number;
  /** Where it floats on the hub's 1440×900 overview. */
  place: { x: number; y: number; scale: number; tilt: number };
}

export const GALAXIES: Galaxy[] = [
  {
    id: "anime",
    name: "Anime",
    colors: ["#FFE2B8", "#FF6FA8", "#8A5BFF"],
    arms: 2,
    seed: 11,
    phase: 0.5,
    place: { x: 345, y: 318, scale: 0.46, tilt: -14 },
  },
  {
    id: "film-tv",
    name: "Film & TV",
    colors: ["#FFF3D6", "#58B8FF", "#3F6BFF"],
    arms: 4,
    seed: 29,
    phase: 2.1,
    place: { x: 1096, y: 372, scale: 0.46, tilt: 12 },
  },
  {
    // No worlds yet: shown as a faint signal.
    id: "games",
    name: "Games & Comics",
    colors: ["#D8FFE6", "#54C98B", "#2E8F7B"],
    arms: 3,
    seed: 47,
    phase: 0,
    place: { x: 706, y: 748, scale: 0.24, tilt: -6 },
  },
];

const WORLDS = new Map(
  GALAXIES.map((g) => [g, UNIVERSES.filter((u) => u.galaxy === g.id)]),
);

export const worldsOf = (galaxy: Galaxy): Universe[] =>
  WORLDS.get(galaxy) ?? [];

export const signalsOf = (galaxy: Galaxy) =>
  SIGNALS.filter((s) => s.galaxy === galaxy.id);

/** Galaxies with at least one world: the ones you can enter. */
export const CHARTED = GALAXIES.filter((g) => worldsOf(g).length > 0);

export const getGalaxy = (id: string | undefined) =>
  CHARTED.find((g) => g.id === id);

export const galaxyOf = (universe: Universe) => getGalaxy(universe.galaxy);

export interface Orbit {
  rx: number;
  ry: number;
  /** Starting angle, in radians. */
  phase: number;
  /** Seconds per turn. */
  period: number;
}

/** Height of an orbit relative to its width: how tilted the disc looks. */
export const FLATNESS = 0.37;

// The innermost orbit clears the text in the middle; the outermost still
// leaves room for a planet on the stage.
const INNER_RX = 400;
const OUTER_RX = 620;
const SIGNAL_RX = 690;

const orbit = (rx: number, phase: number, period: number): Orbit => ({
  rx,
  ry: rx * FLATNESS,
  phase,
  period,
});

/**
 * Orbit of the nth world of a galaxy. They share one period and are evenly
 * spread around the turn, so they never bump into each other.
 */
export const worldOrbit = (galaxy: Galaxy, index: number, count: number) =>
  orbit(
    count > 1
      ? INNER_RX + ((OUTER_RX - INNER_RX) * index) / (count - 1)
      : (INNER_RX + OUTER_RX) / 2,
    galaxy.phase + (index * 2 * Math.PI) / count,
    48,
  );

export const signalOrbit = (index: number, count: number) =>
  orbit(SIGNAL_RX, 1.2 + (index * 2 * Math.PI) / count, 90);

/** Sums a per-world number over a galaxy; undefined while any is unknown. */
export const sumWorlds = (
  galaxy: Galaxy,
  values: Record<string, number | undefined>,
) =>
  worldsOf(galaxy).reduce<number | undefined>((sum, { theme }) => {
    const value = values[theme.id];
    return sum === undefined || value === undefined ? undefined : sum + value;
  }, 0);
