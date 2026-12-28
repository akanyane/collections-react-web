// Requests go through our own origin: a Vercel rewrite in production, the
// Vite proxy in development.
const API = "/api/onepiece";
const BATCH = 100; // the API's maximum page size

export interface ApiName {
  en?: string | null;
  jp?: string | null;
  romaji?: string | null;
}

export const nameOf = (name: ApiName) =>
  name.en || name.romaji || name.jp || "Unknown";

const fetchPage = async <T>(path: string, page: number): Promise<T[]> => {
  const res = await fetch(`${API}/${path}?page=${page}&limit=${BATCH}`);
  // Pages past the end answer 500 instead of an empty list.
  if (res.status === 500 && page > 1) return [];
  if (!res.ok) throw new Error(`One Piece API responded with ${res.status}`);
  return res.json();
};

/**
 * Everything in a collection. Its pagination isn't stable (a few entries
 * repeat across pages), so load it all once and de-duplicate.
 * The first pages load in parallel; after that one at a time, stopping at
 * the first short page, so we never ask for a page far past the end.
 */
export const fetchAll = async <T extends { id: string }>(
  path: string,
  parallel = 1,
): Promise<T[]> => {
  const pages = await Promise.all(
    Array.from({ length: parallel }, (_, i) => fetchPage<T>(path, i + 1)),
  );
  let next = parallel + 1;
  while (pages.every((p) => p.length === BATCH)) {
    pages.push(await fetchPage<T>(path, next++));
  }
  return [...new Map(pages.flat().map((entry) => [entry.id, entry])).values()];
};
