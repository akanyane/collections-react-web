import type { CharacterPage } from "./types";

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

export const emptyPage: CharacterPage = { characters: [], pages: 0, total: 0 };
