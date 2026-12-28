const API = "https://api.potterdb.com/v1";
export const MAX_PAGE_SIZE = 100; // the API's limit

interface ApiPage<T> {
  data: { attributes: T }[];
  meta: { pagination: { records: number } };
}

export type Params = [name: string, value: string][];

/** One page of a Potter DB collection. Later params win over earlier ones. */
export const getPage = async <T>(
  path: string,
  params: Params,
  page = 1,
): Promise<ApiPage<T>> => {
  const query = new URLSearchParams([
    ["page[size]", String(MAX_PAGE_SIZE)],
    ["page[number]", String(page)],
    ...params,
  ]);
  const res = await fetch(`${API}/${path}?${query}`);
  if (!res.ok) throw new Error(`Potter DB responded with ${res.status}`);
  return res.json();
};

/** Every entry of a collection. */
export const getAll = async <T>(path: string, params: Params) => {
  const first = await getPage<T>(path, params);
  const pages = Math.ceil(first.meta.pagination.records / MAX_PAGE_SIZE);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) =>
      getPage<T>(path, params, i + 2),
    ),
  );
  return [first, ...rest].flatMap((p) => p.data.map((d) => d.attributes));
};

export const countRecords = async (path: string, params: Params) =>
  (await getPage(path, [...params, ["page[size]", "1"]])).meta.pagination
    .records;

/** Scaled down by Fandom's image server; some originals weigh megabytes. */
export const scaled = (url: string | null, width: number) =>
  url &&
  `${url.split("/revision/")[0]}/revision/latest/scale-to-width-down/${width}`;
