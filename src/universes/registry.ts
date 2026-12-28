import { digimonAdapter } from "./digimon/adapter";
import { digimonTheme } from "./digimon/theme";
import { harryPotterAdapter } from "./harrypotter/adapter";
import { librarySections } from "./harrypotter/library";
import { harryPotterTheme } from "./harrypotter/theme";
import { onePieceAdapter } from "./onepiece/adapter";
import { logbookSections } from "./onepiece/logbook";
import { onePieceTheme } from "./onepiece/theme";
import { pokemonAdapter } from "./pokemon/adapter";
import { pokemonTheme } from "./pokemon/theme";
import { rickMortyAdapter } from "./rickmorty/adapter";
import { rickMortyTheme } from "./rickmorty/theme";
import { isFandomPlaceholder, starWarsAdapter } from "./starwars/adapter";
import { databankSections } from "./starwars/databank";
import { starWarsTheme } from "./starwars/theme";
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
    theme: onePieceTheme,
    adapter: onePieceAdapter,
    altPrefix: "Portrait of ",
    sections: logbookSections,
  },
  {
    theme: rickMortyTheme,
    adapter: rickMortyAdapter,
    altPrefix: "Portrait of ",
  },
  {
    theme: starWarsTheme,
    adapter: starWarsAdapter,
    altPrefix: "Photo of ",
    isPlaceholderImage: isFandomPlaceholder,
    sections: databankSections,
  },
  {
    theme: digimonTheme,
    adapter: digimonAdapter,
    altPrefix: "Artwork of ",
  },
  {
    theme: harryPotterTheme,
    adapter: harryPotterAdapter,
    altPrefix: "Portrait of ",
    sections: librarySections,
  },
];

export const getUniverse = (id: string | undefined) =>
  UNIVERSES.find((u) => u.theme.id === id);

/** Worlds shown on the hub's outer orbit as "coming soon". */
export const SIGNALS = [{ id: "ghibli", name: "Studio Ghibli", phase: 1.2 }];

/** Live worlds share one period and evenly spaced phases, so they never overlap. */
export const WORLD_PERIOD = 48;
export const SIGNAL_ORBIT = { rx: 690, ry: 250, period: 90 };
