import { memoize, paginate } from "../paginate";
import { CARD_HOVER, MONO } from "../shared";
import type { SectionSource, UniverseAdapter } from "../types";

const API = "https://starwars-databank-server.onrender.com/api/v1";

interface Entry {
  _id: string;
  name: string;
  description: string;
  image: string;
}

interface Page {
  info: { total: number };
  data: Entry[];
}

/** An adapter for one Databank collection, with the icons of the saga first. */
const databankAdapter = (path: string, icons: string[]): UniverseAdapter => {
  const get = async (limit: number): Promise<Page> => {
    // The limit is ignored unless a page is given.
    const res = await fetch(`${API}/${path}?page=1&limit=${limit}`);
    if (!res.ok) throw new Error(`The Databank responded with ${res.status}`);
    return res.json();
  };
  const rank = new Map(icons.map((name, i) => [name, i]));

  // There's no partial name search, so load it all once and search locally.
  const loadIndex = memoize(async () =>
    (await get(1000)).data.sort(
      (a, b) =>
        (rank.get(a.name) ?? icons.length) -
          (rank.get(b.name) ?? icons.length) || a.name.localeCompare(b.name),
    ),
  );

  return {
    async list({ page, query }) {
      const { slice, pages, total } = paginate(
        await loadIndex(),
        query,
        page,
        (entry) => entry.name,
      );
      return {
        characters: slice.map((entry) => ({
          id: entry._id,
          name: entry.name,
          image: entry.image ? `${entry.image}?width=800` : null,
          meta: [],
          extra: entry.description,
        })),
        pages,
        total,
      };
    },
    async count() {
      return (await get(1)).info.total;
    },
  };
};

/** Databank images are film stills, so the cards are landscape. */
const section = (
  id: string,
  label: string,
  kicker: string,
  icons: string[],
): SectionSource => ({
  id,
  label,
  altPrefix: "Still of ",
  credit: {
    api: "Star Wars Databank",
    tagline: "film stills from the Star Wars Databank",
  },
  adapter: databankAdapter(id, icons),
  wide: true,
  card: {
    kicker: {
      text: () => kicker,
      style: {
        fontFamily: MONO,
        fontSize: 10,
        letterSpacing: ".22em",
        textTransform: "uppercase",
        color: "#59C8FF",
      },
    },
    img: { width: "100%", height: "100%", objectFit: "cover" },
    extra: {
      fontSize: 12,
      lineHeight: 1.45,
      color: "#A9C0D4",
      display: "-webkit-box",
      WebkitBoxOrient: "vertical",
      WebkitLineClamp: 2,
      overflow: "hidden",
      flex: "none",
    },
    hover: {
      ...CARD_HOVER,
      mixBlendMode: "screen",
      background:
        "radial-gradient(circle at var(--mx,50%) var(--my,50%), rgba(111,211,255,.3), transparent 45%)",
    },
    hoverReduced: undefined,
  },
});

export const databankSections: SectionSource[] = [
  section("locations", "Locations", "Location", [
    "Tatooine",
    "Hoth",
    "Death Star",
    "Coruscant",
    "Endor",
    "Naboo",
    "Dagobah",
    "Mustafar",
    "Cloud City",
    "Alderaan",
    "Yavin 4",
    "Mos Eisley Cantina",
    "Kashyyyk",
    "Jabba the Hutt's Palace",
    "Jedi Temple",
    "Kamino",
    "Geonosis",
    "Mandalore",
    "Jakku",
    "Scarif",
  ]),
  section("vehicles", "Vehicles", "Vehicle", [
    "Millennium Falcon",
    "X-wing Starfighter",
    "TIE Fighter",
    "Imperial Star Destroyer",
    "AT-AT Walker (All Terrain Armored Transport)",
    "Slave I",
    "Darth Vader's TIE Fighter",
    "AT-ST Walker",
    "Speeder Bike",
    "Podracer",
    "Naboo N-1 Starfighter",
    "Executor",
    "Snowspeeder",
    "Y-wing Starfighter",
    "A-wing Fighter",
    "X-34 Landspeeder",
    "Sandcrawler",
    "TIE Interceptor",
    "The Ghost",
    "Imperial Shuttle",
  ]),
  section("organizations", "Organizations", "Organization", [
    "Jedi Order",
    "Sith",
    "Galactic Empire",
    "Rebel Alliance",
    "Galactic Republic",
    "The First Order",
    "The Resistance",
    "Stormtroopers",
    "Clone Troopers",
    'Clone Force 99 "The Bad Batch"',
    "Knights of Ren",
    "Death Watch",
    "Tusken Raiders",
    "Hutt Clan",
    "Crimson Dawn",
    "Trade Federation",
    "Black Sun",
    "The New Republic",
  ]),
];
