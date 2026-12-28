import { UNIVERSES } from "./registry";
import type { Universe } from "./types";

/** One browsable part of a world: its characters, locations, vehicles… */
export interface Section {
  id: string;
  label: string;
  /** Lowercase plural, e.g. "locations". */
  noun: string;
  /** Path under the world's URL ("" for characters). */
  path: string;
  /** Where its favourites are stored. */
  key: string;
  /** Landscape cards. */
  wide: boolean;
  /** The world as this section shows it: own data source and card tweaks. */
  view: Universe;
}

const CHARACTERS = "characters";

const buildSections = (universe: Universe): Section[] => [
  {
    id: CHARACTERS,
    label: "Characters",
    noun: "characters",
    path: "",
    // The plain id, as saved before worlds had sections.
    key: universe.theme.id,
    wide: false,
    view: universe,
  },
  ...(universe.sections ?? []).map((s) => ({
    id: s.id,
    label: s.label,
    noun: s.label.toLowerCase(),
    path: `/${s.id}`,
    key: `${universe.theme.id}/${s.id}`,
    wide: s.wide ?? false,
    view: {
      galaxy: universe.galaxy,
      theme: {
        ...universe.theme,
        ...s.credit,
        card: { ...universe.theme.card, ...s.card },
      },
      adapter: s.adapter,
      altPrefix: s.altPrefix,
    },
  })),
];

const BY_UNIVERSE = new Map(UNIVERSES.map((u) => [u, buildSections(u)]));

export const getSections = (universe: Universe) =>
  BY_UNIVERSE.get(universe) ?? buildSections(universe);

export const ALL_SECTIONS = UNIVERSES.flatMap(getSections);

/** Every world's characters: what the hub counts. */
export const CHARACTER_SECTIONS = ALL_SECTIONS.filter(
  (s) => s.id === CHARACTERS,
);
