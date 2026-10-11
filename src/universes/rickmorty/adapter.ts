import type { CharacterPage, UniverseAdapter } from "../types";

const API = "https://rickandmortyapi.com/api/character/";

interface ApiCharacter {
  id: number;
  name: string;
  image: string;
  species: string;
  status: string;
}

interface ApiPage {
  info: { count: number; pages: number };
  results: ApiCharacter[];
}

const EMPTY: CharacterPage = { characters: [], pages: 0, total: 0 };

const fetchPage = async (
  page: number,
  query: string,
  signal?: AbortSignal,
): Promise<ApiPage | null> => {
  const url = new URL(API);
  url.searchParams.set("page", String(page + 1));
  if (query.trim()) url.searchParams.set("name", query.trim());

  const res = await fetch(url, { signal });
  // The API answers 404 when a name search has no results.
  if (res.status === 404) return null;
  if (res.status === 429) {
    throw new Error(
      "The Rick and Morty API is rate limiting requests. Try again in a few seconds.",
    );
  }
  if (!res.ok)
    throw new Error(`Rick and Morty API responded with ${res.status}`);
  return res.json();
};

let countPromise: Promise<number> | null = null;

export const rickMortyAdapter: UniverseAdapter = {
  async list({ page, query, signal }) {
    const data = await fetchPage(page, query, signal);
    if (!data) return EMPTY;
    return {
      characters: data.results.map((c) => ({
        id: String(c.id),
        name: c.name,
        image: c.image,
        meta: [c.species, c.status],
      })),
      pages: data.info.pages,
      total: data.info.count,
    };
  },
  count() {
    countPromise ??= fetchPage(0, "")
      .then((data) => data?.info.count ?? 0)
      .catch((error) => {
        countPromise = null;
        throw error;
      });
    return countPromise;
  },
};
