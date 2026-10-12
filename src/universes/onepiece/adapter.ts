import { memoize, paginate } from "../paginate";
import type { Character, UniverseAdapter } from "../types";

// onepieceapi.com doesn't send CORS headers, so requests go through our own
// origin: a Vercel rewrite in production, the Vite proxy in development.
const API = "/api/onepiece/characters";
const BATCH = 100; // the API's maximum page size
const PARALLEL = 4;

interface ApiCharacter {
  id: string;
  name: { en?: string | null; jp?: string | null; romaji?: string | null };
  status?: string | null;
  image_url?: string | null;
  bounties?: { amount: number; is_active: boolean }[];
}

const fetchPage = async (page: number): Promise<ApiCharacter[]> => {
  const res = await fetch(`${API}?page=${page}&limit=${BATCH}`);
  // Pages past the end answer 500 instead of an empty list.
  if (res.status === 500) return [];
  if (!res.ok) throw new Error(`One Piece API responded with ${res.status}`);
  return res.json();
};

/** The highest active bounty, or the highest overall when none is active. */
const bountyOf = (c: ApiCharacter) => {
  const bounties = c.bounties ?? [];
  const active = bounties.filter((b) => b.is_active);
  const amounts = (active.length ? active : bounties).map((b) => b.amount);
  return amounts.length ? Math.max(...amounts) : null;
};

const toCharacter = (c: ApiCharacter): Character => {
  const bounty = bountyOf(c);
  return {
    id: c.id,
    name: c.name.en || c.name.romaji || c.name.jp || "Unknown",
    image: c.image_url || null,
    meta: [
      bounty === null
        ? "No bounty on record"
        : `฿ ${bounty.toLocaleString("en-US")} —`,
    ],
    extra: c.name.jp || undefined,
    status: c.status ?? undefined,
  };
};

// Its pagination isn't stable (a few characters repeat across pages), so
// load everything once, de-duplicate and sort, then paginate locally.
// The first pages load in parallel; after that one at a time, stopping at
// the first short page, so we never ask for a page past the end (which the
// API answers with a 500).
const loadIndex = memoize(async () => {
  const pages = await Promise.all(
    Array.from({ length: PARALLEL }, (_, i) => fetchPage(i + 1)),
  );
  let next = PARALLEL + 1;
  while (pages.every((p) => p.length === BATCH)) {
    pages.push(await fetchPage(next++));
  }
  const byId = new Map<string, Character>();
  for (const c of pages.flat()) byId.set(c.id, toCharacter(c));
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
});

export const onePieceAdapter: UniverseAdapter = {
  async list({ page, query }) {
    const { slice, pages, total } = paginate(
      await loadIndex(),
      query,
      page,
      (c) => `${c.name} ${c.extra ?? ""}`,
    );
    return { characters: slice, pages, total };
  },
  async count() {
    return (await loadIndex()).length;
  },
};
