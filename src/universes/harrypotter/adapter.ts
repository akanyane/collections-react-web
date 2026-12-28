import { type Entry, indexAdapter, memoize } from "../paginate";
import { countRecords, getAll, getPage, type Params, scaled } from "./api";
import { FAMOUS, UNSORTED } from "./famous";

const HOUSES = ["Gryffindor", "Slytherin", "Ravenclaw", "Hufflepuff"];

interface ApiCharacter {
  slug: string;
  name: string;
  image: string | null;
  house: string | null;
  species: string | null;
  blood_status: string | null;
}

const FIELDS: Params = [
  ["fields[character]", "slug,name,image,house,species,blood_status"],
  ["filter[image_not_null]", "true"],
];

// The API lists thousands of extras ("Unidentified workman"). Keep whoever
// was sorted into a Hogwarts house, plus the famous faces who weren't.
const sorted: Params = [
  ...FIELDS,
  ...HOUSES.map((h): Params[number] => ["filter[house_in][]", h]),
];
const unsorted: Params = [
  ...FIELDS,
  ...Object.values(UNSORTED).map((name): Params[number] => [
    "filter[name_in][]",
    name,
  ]),
];

/** "Pure-blood or half-blood (possibly)" → "Pure-blood". */
const firstTerm = (value: string | null) =>
  value?.split(/ or |[(,]/)[0].trim() ?? "";

const toEntry = (c: ApiCharacter): Entry => {
  const name = FAMOUS[c.slug] ?? c.name;
  return {
    character: {
      id: c.slug,
      name,
      image: scaled(c.image, 400),
      meta: [firstTerm(c.species), firstTerm(c.blood_status)].filter(Boolean),
      ...(c.house && HOUSES.includes(c.house) && { group: c.house }),
    },
    // Known name, full name and slug: "Voldemort", "Tom Marvolo Riddle", "tom riddle".
    search: `${name} ${c.name} ${c.slug.replaceAll("-", " ")}`,
  };
};

const RANK = new Map(Object.keys(FAMOUS).map((slug, i) => [slug, i]));
const rank = (entry: Entry) => RANK.get(entry.character.id) ?? RANK.size;

const loadIndex = memoize(async () => {
  const [housed, others] = await Promise.all([
    getAll<ApiCharacter>("characters", sorted),
    getPage<ApiCharacter>("characters", unsorted),
  ]);
  // Names aren't unique (there are two Hedwigs), slugs are.
  const famous = others.data
    .map((d) => d.attributes)
    .filter((c) => c.slug in UNSORTED);
  // Famous characters first, then everyone else alphabetically.
  return [...housed, ...famous]
    .map(toEntry)
    .sort(
      (a, b) =>
        rank(a) - rank(b) || a.character.name.localeCompare(b.character.name),
    );
});

export const harryPotterAdapter = indexAdapter(
  loadIndex,
  async () =>
    (await countRecords("characters", sorted)) + Object.keys(UNSORTED).length,
);
