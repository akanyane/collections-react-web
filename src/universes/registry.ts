import { pokemonAdapter } from "./pokemon/adapter";
import { pokemonTheme } from "./pokemon/theme";
import { rickMortyAdapter } from "./rickmorty/adapter";
import { rickMortyTheme } from "./rickmorty/theme";
import type { Universe } from "./types";

/**
 * Every live universe. Adding one = a theme + an adapter + an entry here;
 * the hub, routes and navigation are all driven by this list.
 */
export const UNIVERSES: Universe[] = [
  {
    theme: pokemonTheme,
    adapter: pokemonAdapter,
    altPrefix: "Pixel sprite of ",
  },
  {
    theme: rickMortyTheme,
    adapter: rickMortyAdapter,
    altPrefix: "Portrait of ",
  },
];

export const getUniverse = (id: string | undefined) =>
  UNIVERSES.find((u) => u.theme.id === id);

/** Worlds shown on the hub's outer orbit as "coming soon". */
export const SIGNALS = [
  { id: "starwars", name: "Star Wars", phase: 0.9 },
  { id: "ghibli", name: "Studio Ghibli", phase: 2.3 },
  { id: "harrypotter", name: "Harry Potter", phase: 3.7 },
  { id: "digimon", name: "Digimon", phase: 5.3 },
];

export const SIGNAL_ORBIT = { rx: 690, ry: 250, rev: 1 / 200 };
