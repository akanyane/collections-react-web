import type { FavouritesState } from "../redux/favourites";
import { UNIVERSES } from "../universes/registry";
import type { Character } from "../universes/types";

const APP = "zukan";
const VERSION = 1;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Keeps only known, well-formed fields; null when it isn't a character. */
const parseCharacter = (value: unknown): Character | null => {
  if (!isRecord(value)) return null;
  const { id, name, image, meta, extra, group, status } = value;
  if (typeof id !== "string" || typeof name !== "string") return null;
  return {
    id,
    name,
    image:
      typeof image === "string" && image.startsWith("https://") ? image : null,
    meta: Array.isArray(meta) ? meta.filter((m) => typeof m === "string") : [],
    ...(typeof extra === "string" && { extra }),
    ...(typeof group === "string" && { group }),
    ...(typeof status === "string" && { status }),
  };
};

/** Reads an exported file. Throws when it isn't a Zukan collection. */
export const parseBackup = (text: string): FavouritesState => {
  const data: unknown = JSON.parse(text);
  if (
    !isRecord(data) ||
    data.app !== APP ||
    data.version !== VERSION ||
    !isRecord(data.favourites)
  ) {
    throw new Error("Not a Zukan collection");
  }
  const favourites: FavouritesState = {};
  for (const { theme } of UNIVERSES) {
    const list = data.favourites[theme.id];
    if (!Array.isArray(list)) continue;
    favourites[theme.id] = list
      .map(parseCharacter)
      .filter((character) => character !== null);
  }
  return favourites;
};

/** Downloads the collection as a JSON file. */
export const downloadBackup = (favourites: FavouritesState) => {
  const json = JSON.stringify(
    { app: APP, version: VERSION, favourites },
    null,
    2,
  );
  const url = URL.createObjectURL(
    new Blob([json], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "zukan-collection.json";
  link.click();
  // Give the browser time to start the download before freeing the file.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};
