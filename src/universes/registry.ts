import { digimonAdapter } from "./digimon/adapter";
import { digimonTheme } from "./digimon/theme";
import type { GalaxyId } from "./galaxies";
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
    galaxy: "anime",
    theme: pokemonTheme,
    adapter: pokemonAdapter,
    altPrefix: "Pixel sprite of ",
  },
  {
    galaxy: "anime",
    theme: onePieceTheme,
    adapter: onePieceAdapter,
    altPrefix: "Portrait of ",
    sections: logbookSections,
  },
  {
    galaxy: "film-tv",
    theme: rickMortyTheme,
    adapter: rickMortyAdapter,
    altPrefix: "Portrait of ",
  },
  {
    galaxy: "film-tv",
    theme: starWarsTheme,
    adapter: starWarsAdapter,
    altPrefix: "Photo of ",
    isPlaceholderImage: isFandomPlaceholder,
    sections: databankSections,
  },
  {
    galaxy: "anime",
    theme: digimonTheme,
    adapter: digimonAdapter,
    altPrefix: "Artwork of ",
  },
  {
    galaxy: "film-tv",
    theme: harryPotterTheme,
    adapter: harryPotterAdapter,
    altPrefix: "Portrait of ",
    sections: librarySections,
  },
];

export const getUniverse = (id: string | undefined) =>
  UNIVERSES.find((u) => u.theme.id === id);

/** Worlds shown on their galaxy's outer orbit as "coming soon". */
export const SIGNALS: { id: string; name: string; galaxy: GalaxyId }[] = [
  { id: "ghibli", name: "Studio Ghibli", galaxy: "anime" },
];
