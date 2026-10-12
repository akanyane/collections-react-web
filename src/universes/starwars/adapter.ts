import { memoize, paginate } from "../paginate";
import { capitalize } from "../shared";
import type { Character, UniverseAdapter } from "../types";

// The whole dataset is one static JSON file (87 characters).
const API = "https://akabab.github.io/starwars-api/api/all.json";

interface ApiCharacter {
  id: number;
  name: string;
  image?: string;
  species?: string;
  homeworld?: string | string[] | null;
}

const titleCase = (value: string) => value.split(" ").map(capitalize).join(" ");

const toCharacter = (c: ApiCharacter): Character => {
  const homeworld = [c.homeworld ?? []].flat().map(titleCase).join(" / ");
  return {
    id: String(c.id),
    name: c.name,
    image: c.image || null,
    meta: [c.species ? titleCase(c.species) : "", homeworld].filter(Boolean),
  };
};

const loadIndex = memoize(async () => {
  const res = await fetch(API);
  if (!res.ok) throw new Error(`Star Wars API responded with ${res.status}`);
  const data = (await res.json()) as ApiCharacter[];
  return data.map(toCharacter);
});

export const starWarsAdapter: UniverseAdapter = {
  async list({ page, query }) {
    const { slice, pages, total } = paginate(
      await loadIndex(),
      query,
      page,
      (c) => c.name,
    );
    return { characters: slice, pages, total };
  },
  async count() {
    return (await loadIndex()).length;
  },
};

/**
 * Fandom serves a 300×171 "no image" graphic for records whose image is
 * gone (about a quarter of them), instead of an error.
 */
export const isFandomPlaceholder = (img: HTMLImageElement) =>
  img.naturalWidth === 300 && img.naturalHeight === 171;
