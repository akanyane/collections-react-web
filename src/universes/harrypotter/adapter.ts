import { memoize, paginate } from "../paginate";
import type { Character, UniverseAdapter } from "../types";
import { FAMOUS, UNSORTED } from "./famous";

const API = "https://api.potterdb.com/v1/characters";
const HOUSES = ["Gryffindor", "Slytherin", "Ravenclaw", "Hufflepuff"];
const MAX_PAGE_SIZE = 100; // the API's limit

interface ApiCharacter {
  slug: string;
  name: string;
  image: string | null;
  house: string | null;
  species: string | null;
  blood_status: string | null;
}

interface ApiPage {
  data: { attributes: ApiCharacter }[];
  meta: { pagination: { records: number } };
}

interface Entry {
  character: Character;
  /** Known name, full name and slug: "Voldemort", "Tom Marvolo Riddle", "tom riddle". */
  search: string;
}

const get = async (filters: [string, string][], page = 1): Promise<ApiPage> => {
  const params = new URLSearchParams([
    ["fields[character]", "slug,name,image,house,species,blood_status"],
    ["filter[image_not_null]", "true"],
    ["page[size]", String(MAX_PAGE_SIZE)],
    ["page[number]", String(page)],
    ...filters,
  ]);
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) throw new Error(`Potter DB responded with ${res.status}`);
  return res.json();
};

// The API lists thousands of extras ("Unidentified workman"). Keep whoever
// was sorted into a Hogwarts house, plus the famous faces who weren't.
const sorted = HOUSES.map((h): [string, string] => ["filter[house_in][]", h]);
const unsorted = Object.values(UNSORTED).map((name): [string, string] => [
  "filter[name_in][]",
  name,
]);

/** Scaled down by Fandom's image server; some originals weigh megabytes. */
const portrait = (url: string | null) =>
  url &&
  `${url.split("/revision/")[0]}/revision/latest/scale-to-width-down/400`;

/** "Pure-blood or half-blood (possibly)" → "Pure-blood". */
const firstTerm = (value: string | null) =>
  value?.split(/ or |[(,]/)[0].trim() ?? "";

const toEntry = (c: ApiCharacter): Entry => {
  const name = FAMOUS[c.slug] ?? c.name;
  return {
    character: {
      id: c.slug,
      name,
      image: portrait(c.image),
      meta: [firstTerm(c.species), firstTerm(c.blood_status)].filter(Boolean),
      ...(c.house && HOUSES.includes(c.house) && { group: c.house }),
    },
    search: `${name} ${c.name} ${c.slug.replaceAll("-", " ")}`,
  };
};

const RANK = new Map(Object.keys(FAMOUS).map((slug, i) => [slug, i]));
const rank = (entry: Entry) => RANK.get(entry.character.id) ?? RANK.size;

const loadIndex = memoize(async () => {
  const [first, others] = await Promise.all([get(sorted), get(unsorted)]);
  const pages = Math.ceil(first.meta.pagination.records / MAX_PAGE_SIZE);
  const rest = await Promise.all(
    Array.from({ length: pages - 1 }, (_, i) => get(sorted, i + 2)),
  );
  const housed = [first, ...rest].flatMap((page) => page.data);
  // Names aren't unique (there are two Hedwigs), slugs are.
  const famous = others.data.filter((c) => c.attributes.slug in UNSORTED);
  // Famous characters first, then everyone else alphabetically.
  return [...housed, ...famous]
    .map((c) => toEntry(c.attributes))
    .sort(
      (a, b) =>
        rank(a) - rank(b) || a.character.name.localeCompare(b.character.name),
    );
});

export const harryPotterAdapter: UniverseAdapter = {
  async list({ page, query }) {
    const index = await loadIndex();
    const { slice, pages, total } = paginate(
      index,
      query,
      page,
      (e) => e.search,
    );
    return { characters: slice.map((e) => e.character), pages, total };
  },
  async count() {
    const { meta } = await get([...sorted, ["page[size]", "1"]]);
    return meta.pagination.records + Object.keys(UNSORTED).length;
  },
};
