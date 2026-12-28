import { indexAdapter, memoize } from "../paginate";
import type { Character } from "../types";
import { type ApiName, fetchAll, nameOf } from "./api";

const PARALLEL = 4;

interface ApiCharacter {
  id: string;
  name: ApiName;
  status?: string | null;
  image_url?: string | null;
  bounties?: { amount: number; is_active: boolean }[];
}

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
    name: nameOf(c.name),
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

const loadIndex = memoize(async () =>
  (await fetchAll<ApiCharacter>("characters", PARALLEL))
    .map(toCharacter)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((character) => ({
      character,
      search: `${character.name} ${character.extra ?? ""}`,
    })),
);

export const onePieceAdapter = indexAdapter(loadIndex);
