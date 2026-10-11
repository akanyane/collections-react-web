import { capitalize } from "../shared";
import type { Character, UniverseAdapter } from "../types";

const API = "https://pokeapi.co/api/v2";
const SPRITES =
  "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";
const PAGE_SIZE = 20;

interface IndexEntry {
  id: number;
  name: string;
}

// PokéAPI has no search endpoint, so we load the species index once (~1k
// entries) and search and paginate it locally.
let indexPromise: Promise<IndexEntry[]> | null = null;

const loadIndex = () => {
  indexPromise ??= fetch(`${API}/pokemon-species?limit=100000`)
    .then((res) => {
      if (!res.ok) throw new Error(`PokéAPI responded with ${res.status}`);
      return res.json() as Promise<{
        results: { name: string; url: string }[];
      }>;
    })
    .then((data) =>
      data.results
        .map((entry) => ({
          name: entry.name,
          id: Number(entry.url.split("/").at(-2)),
        }))
        .sort((a, b) => a.id - b.id),
    )
    .catch((error) => {
      indexPromise = null;
      throw error;
    });
  return indexPromise;
};

const displayName = (name: string) => name.split("-").map(capitalize).join("-");

const fetchTypes = async (id: number, signal?: AbortSignal) => {
  try {
    const res = await fetch(`${API}/pokemon/${id}`, { signal });
    if (!res.ok) return [];
    const data = (await res.json()) as { types: { type: { name: string } }[] };
    return data.types.map((t) => capitalize(t.type.name));
  } catch (error) {
    if (signal?.aborted) throw error;
    return [];
  }
};

const toCharacter = (entry: IndexEntry, types: string[]): Character => ({
  id: String(entry.id),
  name: displayName(entry.name),
  image: `${SPRITES}/${entry.id}.png`,
  meta: [
    `#${String(entry.id).padStart(3, "0")}`,
    ...(types.length ? [types.join(" / ")] : []),
  ],
});

export const pokemonAdapter: UniverseAdapter = {
  async list({ page, query, signal }) {
    const index = await loadIndex();
    const q = query.trim().toLowerCase().replace(/\s+/g, "-");
    const matches = q ? index.filter((e) => e.name.includes(q)) : index;
    const slice = matches.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
    const types = await Promise.all(slice.map((e) => fetchTypes(e.id, signal)));
    return {
      characters: slice.map((entry, i) => toCharacter(entry, types[i])),
      pages: Math.ceil(matches.length / PAGE_SIZE),
      total: matches.length,
    };
  },
  async count() {
    return (await loadIndex()).length;
  },
};
