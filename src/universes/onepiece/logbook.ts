import { type Entry, indexAdapter, memoize } from "../paginate";
import type { SectionSource } from "../types";
import { type ApiName, fetchAll, nameOf } from "./api";
import { onePieceTheme } from "./theme";

const { card } = onePieceTheme;

interface ApiEntry {
  id: string;
  name: ApiName;
  image_url: string | null;
}

/** Sorts by position in a list of keys, then by name. */
const iconsFirst =
  <T extends ApiEntry>(icons: string[], keyOf: (entry: T) => string) =>
  (a: T, b: T) => {
    const rank = (entry: T) => {
      const i = icons.indexOf(keyOf(entry));
      return i < 0 ? icons.length : i;
    };
    return rank(a) - rank(b) || nameOf(a.name).localeCompare(nameOf(b.name));
  };

interface Fruit extends ApiEntry {
  type: string;
  sub_type: string | null;
  model: ApiName | null;
  users: { name: ApiName; is_active: boolean }[];
}

/** "…/fruit/mera-mera-no-mi.webp" → "mera-mera-no-mi". */
const fileOf = (entry: ApiEntry) =>
  entry.image_url?.split("/").pop()?.split(".")[0] ?? "";

// Few fruits have a drawing of their own; the rest share one per type.
const DRAWN_FRUITS = [
  "hito-hito-no-mi-nika",
  "mera-mera-no-mi",
  "gura-gura-no-mi",
  "bara-bara-no-mi",
  "uo-uo-no-mi-seiryu",
  "goro-goro-no-mi",
  "mero-mero-no-mi",
  "nikyu-nikyu-no-mi",
  "moku-moku-no-mi",
  "kage-kage-no-mi",
  "neko-neko-no-mi-leopard",
  "horo-horo-no-mi",
  "hito-hito-no-mi",
  "hobi-hobi-no-mi",
  "nui-nui-no-mi",
  "supa-supa-no-mi",
  "mane-mane-no-mi",
  "doru-doru-no-mi",
  "bomu-bomu-no-mi",
  "kiro-kiro-no-mi",
  "sube-sube-no-mi",
  "awa-awa-no-mi",
  "ushi-ushi-no-mi-giraffe",
  "ushi-ushi-no-mi-bison",
  "hebi-hebi-no-mi-yamata-no-orochi",
  "fude-fude-no-mi",
];

const loadFruits = memoize(async () => {
  const fruits = await fetchAll<Fruit>("devil-fruits");
  return fruits.sort(iconsFirst(DRAWN_FRUITS, fileOf)).map((f): Entry => {
    const model = f.model && nameOf(f.model);
    const name = nameOf(f.name) + (model ? `, Model: ${model}` : "");
    const user = f.users.find((u) => u.is_active) ?? f.users[0];
    return {
      character: {
        id: f.id,
        name,
        image: f.image_url,
        meta: user ? [nameOf(user.name)] : [],
        extra: f.name.jp ?? undefined,
        group: f.type,
        status: [f.sub_type?.split(" ")[0], f.type].filter(Boolean).join(" "),
      },
      // Past users count too: "ace" finds the Flame-Flame Fruit.
      search: [name, f.name.romaji, f.name.jp, f.type]
        .concat(f.users.map((u) => nameOf(u.name)))
        .join(" "),
    };
  });
});

interface Place extends ApiEntry {
  extra_data: { affiliation: string | null } | null;
}

interface Ship extends Place {
  type: string | null;
  status: string;
}

interface Island extends Place {
  sea: string | null;
}

/** "Straw Hat Pirates; Galley-La Company" → "Straw Hat Pirates". */
const affiliationOf = (place: Place) =>
  place.extra_data?.affiliation?.split(/[;,]/)[0].trim();

const placeLoader = <T extends Place>(
  path: string,
  icons: string[],
  detailsOf: (place: T) => { group: string; status?: string },
) =>
  memoize(async () => {
    const places = await fetchAll<T>(path);
    return places
      .sort(iconsFirst(icons, (p) => nameOf(p.name)))
      .map((p): Entry => {
        const affiliation = affiliationOf(p);
        const name = nameOf(p.name);
        return {
          character: {
            id: p.id,
            name,
            image: p.image_url,
            meta: affiliation ? [affiliation] : [],
            extra: p.name.jp ?? undefined,
            ...detailsOf(p),
          },
          search: [name, p.name.romaji, p.name.jp, affiliation].join(" "),
        };
      });
  });

const loadShips = placeLoader<Ship>(
  "ships",
  [
    "Thousand Sunny",
    "Going Merry",
    "Moby Dick",
    "Red Force",
    "Oro Jackson",
    "Thriller Bark",
    "Polar Tang",
    "Victoria Punk",
    "Queen Mama Chanter",
    "Baratie",
    "Ark Maxim",
    "Big Top",
    "Striker",
    "Noah",
    "Puffing Tom",
    "Rocketman",
  ],
  (ship) => ({ group: ship.type ?? "Ship", status: ship.status }),
);

const loadIslands = placeLoader<Island>(
  "islands",
  [
    "Wano Country",
    "Skypiea",
    "Water 7",
    "Alabasta Kingdom",
    "Dressrosa",
    "Whole Cake Island",
    "Marineford",
    "Fish-Man Island",
    "Sabaody Archipelago",
    "Enies Lobby",
    "Egghead",
    "Elbaph",
    "Drum Island",
    "Punk Hazard",
    "Zou",
    "Ohara",
    "Little Garden",
    "Onigashima",
    "Loguetown",
    "Laugh Tale",
  ],
  (island) => ({ group: island.sea ?? "Island" }),
);

const kickerStyle = {
  ...card.kicker?.style,
  fontSize: 17,
  letterSpacing: ".08em",
} as const;

// Drawings and screenshots of every shape: show them whole.
const img = {
  width: "100%",
  height: "100%",
  objectFit: "contain",
  filter: "sepia(.18) saturate(.95)",
} as const;

const empty = {
  ...card.empty,
  caption: card.empty.caption && { ...card.empty.caption, text: "NO PICTURE" },
};

const FRUIT_COLORS: Record<string, string> = {
  Paramecia: "#6A2C91",
  Zoan: "#8A5210",
  Logia: "#B3261E",
};

const placeSection = (
  id: string,
  label: string,
  altPrefix: string,
  load: () => Promise<Entry[]>,
): SectionSource => ({
  id,
  label,
  altPrefix,
  credit: { api: "onepieceapi.com", tagline: "logbook from onepieceapi.com" },
  adapter: indexAdapter(load),
  wide: true,
  card: {
    kicker: { text: (c) => c.group ?? null, style: kickerStyle },
    img,
    ambient: true,
    empty,
    stamp: card.stamp && {
      text: (c) => (c.status === "Destroyed" ? "DESTROYED" : null),
      style: {
        ...card.stamp.style,
        mixBlendMode: "normal",
        background: "rgba(243,229,196,.82)",
      },
    },
  },
});

export const logbookSections: SectionSource[] = [
  {
    id: "devil-fruits",
    label: "Devil Fruits",
    altPrefix: "Drawing of the ",
    credit: {
      api: "onepieceapi.com",
      tagline: "fruit encyclopedia from onepieceapi.com",
    },
    adapter: indexAdapter(loadFruits),
    card: {
      tint: (c) => FRUIT_COLORS[c.group ?? ""] ?? "#5E4630",
      kicker: {
        text: (c) => c.status ?? null,
        style: { ...kickerStyle, fontSize: 15, color: "var(--tint)" },
      },
      img: { ...img, objectFit: "cover" },
      empty,
      stamp: undefined,
    },
  },
  placeSection("ships", "Ships", "Picture of the ", loadShips),
  placeSection("islands", "Islands", "View of ", loadIslands),
];
