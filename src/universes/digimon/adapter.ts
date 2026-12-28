import { memoize, paginate } from "../paginate";
import type { Character, UniverseAdapter } from "../types";

const API = "https://digi-api.com/api/v1/digimon";

interface IndexEntry {
  id: number;
  name: string;
  image: string;
}

interface IndexPage {
  content: IndexEntry[];
  pageable: { totalElements: number };
}

interface Details {
  levels: { level: string }[];
  types: { type: string }[];
}

const fetchIndex = async (pageSize: number): Promise<IndexPage> => {
  const res = await fetch(`${API}?pageSize=${pageSize}`);
  if (!res.ok) throw new Error(`Digi-API responded with ${res.status}`);
  return res.json();
};

// The API's search only matches the start of a name ("grey" misses
// WarGreymon), so load the index once and search it locally.
const loadIndex = memoize(async () => (await fetchIndex(5000)).content);

/** Level and type, which the index doesn't include. */
const fetchMeta = async (id: number, signal?: AbortSignal) => {
  try {
    const res = await fetch(`${API}/${id}`, { signal });
    if (!res.ok) return [];
    const { levels, types } = (await res.json()) as Details;
    return [levels[0]?.level, types[0]?.type].filter(Boolean);
  } catch (error) {
    if (signal?.aborted) throw error;
    return [];
  }
};

export const digimonAdapter: UniverseAdapter = {
  async list({ page, query, signal }) {
    const index = await loadIndex();
    const { slice, pages, total } = paginate(index, query, page, (d) => d.name);
    const characters = await Promise.all(
      slice.map(
        async ({ id, name, image }): Promise<Character> => ({
          id: String(id),
          name,
          image,
          meta: await fetchMeta(id, signal),
        }),
      ),
    );
    return { characters, pages, total };
  },
  async count() {
    return (await fetchIndex(1)).pageable.totalElements;
  },
};
