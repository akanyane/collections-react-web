import type { Character, CharacterPage, UniverseAdapter } from "./types";

export const PAGE_SIZE = 20;

/**
 * Searches and paginates a fully loaded index in memory, for sources that
 * have no (reliable) search or pagination of their own.
 */
export const paginate = <T>(
  index: T[],
  query: string,
  page: number,
  name: (entry: T) => string,
) => {
  const q = query.trim().toLowerCase();
  const matches = q
    ? index.filter((entry) => name(entry).toLowerCase().includes(q))
    : index;
  return {
    slice: matches.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE),
    pages: Math.ceil(matches.length / PAGE_SIZE),
    total: matches.length,
  };
};

/** Caches a loader's promise, and forgets it on failure so a retry refetches. */
export const memoize = <T>(load: () => Promise<T>) => {
  let promise: Promise<T> | null = null;
  return () => {
    promise ??= load().catch((error) => {
      promise = null;
      throw error;
    });
    return promise;
  };
};

export interface Entry {
  character: Character;
  /** Text the search looks in. */
  search: string;
}

/** An adapter over an index that's loaded once and searched locally. */
export const indexAdapter = (
  loadIndex: () => Promise<Entry[]>,
  /** A cheaper way to get the total, if the source has one. */
  count = async () => (await loadIndex()).length,
): UniverseAdapter => ({
  async list({ page, query }) {
    const { slice, pages, total } = paginate(
      await loadIndex(),
      query,
      page,
      (entry) => entry.search,
    );
    return { characters: slice.map((e) => e.character), pages, total };
  },
  count,
});

export const emptyPage: CharacterPage = { characters: [], pages: 0, total: 0 };
