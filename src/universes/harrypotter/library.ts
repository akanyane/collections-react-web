import { indexAdapter, memoize } from "../paginate";
import type { SectionSource } from "../types";
import { countRecords, getAll, type Params, scaled } from "./api";
import { harryPotterTheme } from "./theme";

const { card } = harryPotterTheme;

const WITH_IMAGE: Params = [["filter[image_not_null]", "true"]];

/** Card colours for the light of a spell or the look of a potion. */
const COLORS: Record<string, string> = {
  red: "#8E1B22",
  scarlet: "#8E1B22",
  orange: "#9A4A12",
  gold: "#8A6412",
  golden: "#8A6412",
  yellow: "#857012",
  green: "#17603C",
  turquoise: "#12666B",
  blue: "#234A94",
  purple: "#5B2A86",
  violet: "#5B2A86",
  pink: "#94285F",
  silver: "#5A6478",
  white: "#66708A",
  black: "#26222E",
};

/** The first colour a description mentions, if any. */
const colorIn = (text: string | null) =>
  text
    ?.toLowerCase()
    .split(/\W+/)
    .find((word) => word in COLORS);

const tint = (fallback: string) => (c: { group?: string }) =>
  COLORS[c.group ?? ""] ?? fallback;

/** "Lumos(LOO-mos)" → "Lumos". */
const incantationOf = (value: string | null) => {
  const words = value?.split("(")[0].trim();
  return words && !/^(unknown|none)$/i.test(words) ? words : null;
};

/** Sorts by position in a list of slugs, then by name. */
const iconsFirst = (icons: string[]) => {
  const rank = new Map(icons.map((slug, i) => [slug, i]));
  const at = (slug: string) => rank.get(slug) ?? icons.length;
  return (a: Named, b: Named) =>
    at(a.slug) - at(b.slug) || a.name.localeCompare(b.name);
};

interface Named {
  slug: string;
  name: string;
}

interface Spell extends Named {
  image: string | null;
  category: string | null;
  effect: string | null;
  incantation: string | null;
  light: string | null;
}

const loadSpells = memoize(async () => {
  const spells = await getAll<Spell>("spells", WITH_IMAGE);
  return spells
    .sort(
      iconsFirst([
        "patronus-charm",
        "killing-curse",
        "disarming-charm",
        "levitation-charm",
        "wand-lighting-charm",
        "stunning-spell",
        "summoning-charm",
        "unlocking-charm",
        "shield-charm",
        "cruciatus-curse",
        "imperius-curse",
        "memory-charm",
        "mending-charm",
        "fiendfyre",
        "morsmordre",
        "full-body-bind-curse",
        "reductor-curse",
        "fire-making-spell",
        "unbreakable-vow",
        "legilimency-spell",
      ]),
    )
    .map((s) => {
      const incantation = incantationOf(s.incantation);
      return {
        character: {
          id: s.slug,
          name: s.name.trim(),
          // A third of them are animated clips, which get heavy fast.
          image: scaled(s.image, /\.gif/i.test(s.image ?? "") ? 400 : 600),
          meta: incantation ? [`“${incantation}”`] : [],
          extra: s.effect ?? undefined,
          group: colorIn(s.light),
          status: s.category?.split(/[,(/]/)[0].trim(),
        },
        search: `${s.name} ${incantation ?? ""}`,
      };
    });
});

interface Potion extends Named {
  image: string | null;
  characteristics: string | null;
  difficulty: string | null;
  effect: string | null;
}

const loadPotions = memoize(async () => {
  const potions = await getAll<Potion>("potions", WITH_IMAGE);
  return potions
    .sort(
      iconsFirst([
        "felix-felicis",
        "polyjuice-potion",
        "amortentia",
        "veritaserum",
        "wolfsbane-potion",
        "draught-of-living-death",
        "elixir-of-life",
        "skele-gro",
        "wiggenweld-potion",
        "draught-of-peace",
        "pepperup-potion",
        "love-potion",
        "ageing-potion",
        "shrinking-solution",
        "elixir-to-induce-euphoria",
      ]),
    )
    .map((p) => ({
      character: {
        id: p.slug,
        name: p.name,
        image: scaled(p.image, 400),
        meta: [],
        extra: p.effect ?? undefined,
        group: colorIn(p.characteristics),
        // "Moderate to Advanced" → "Moderate"
        status: p.difficulty
          ?.split(" to ")[0]
          .replace("Ordinary Wizarding Level", "O.W.L."),
      },
      search: p.name,
    }));
});

interface Movie {
  slug: string;
  title: string;
  poster: string | null;
  release_date: string;
  running_time: string | null;
  directors: string[] | null;
}

/** The API repeats the second film's date for the third. */
const YEAR_FIXES: Record<string, string> = {
  "harry-potter-and-the-prisoner-of-azkaban": "2004",
};

const loadMovies = memoize(async () => {
  const movies = await getAll<Movie>("movies", []);
  return movies
    .map((m) => ({
      ...m,
      year: YEAR_FIXES[m.slug] ?? m.release_date.slice(0, 4),
    }))
    .sort((a, b) => a.year.localeCompare(b.year))
    .map((m) => ({
      character: {
        id: m.slug,
        name: m.title
          .replace(/^Harry Potter and /, "")
          .replace(/^the /, "The "),
        image: m.poster,
        meta: m.running_time ? [m.running_time] : [],
        extra: m.directors?.length
          ? `Directed by ${m.directors.join(", ")}`
          : undefined,
        status: m.year,
      },
      search: m.title,
    }));
});

const description = {
  fontSize: 12,
  lineHeight: 1.35,
  color: "#EBD9B4",
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
  overflow: "hidden",
  flex: "none",
} as const;

const kicker = (fallback: string) => ({
  text: (c: { status?: string }) => c.status || fallback,
  style: card.kicker?.style ?? {},
});

/** Film stills, game icons and drawings of every shape: show them whole. */
const wholeImage = {
  ...card.img,
  objectFit: "contain",
  objectPosition: "50%",
} as const;

export const librarySections: SectionSource[] = [
  {
    id: "spells",
    label: "Spells",
    altPrefix: "Depiction of ",
    credit: { api: "Potter DB", tagline: "spellwork from potterdb.com" },
    adapter: indexAdapter(loadSpells, () => countRecords("spells", WITH_IMAGE)),
    wide: true,
    card: {
      tint: tint("#2B3566"),
      kicker: kicker("Spell"),
      img: wholeImage,
      ambient: true,
      extra: { ...description, WebkitLineClamp: 1 },
    },
  },
  {
    id: "potions",
    label: "Potions",
    altPrefix: "Depiction of ",
    credit: { api: "Potter DB", tagline: "brewed from potterdb.com" },
    adapter: indexAdapter(loadPotions, () =>
      countRecords("potions", WITH_IMAGE),
    ),
    card: {
      tint: tint("#3A4A3C"),
      kicker: kicker("Potion"),
      img: wholeImage,
      ambient: true,
      extra: description,
    },
  },
  {
    id: "movies",
    label: "Movies",
    altPrefix: "Cover of ",
    credit: { api: "Potter DB", tagline: "film reels from potterdb.com" },
    adapter: indexAdapter(loadMovies),
    card: {
      tint: () => "#2A2440",
      kicker: kicker("Film"),
      // The covers come with a wide transparent margin.
      img: { ...wholeImage, transform: "scale(1.15)" },
      ambient: true,
      extra: { ...description, WebkitLineClamp: 1 },
    },
  },
];
