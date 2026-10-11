import type { CSSProperties } from "react";

/** A character, normalised from whatever shape the universe's API returns. */
export interface Character {
  id: string;
  name: string;
  image: string | null;
  meta: string[];
}

export interface CharacterPage {
  characters: Character[];
  /** Total number of pages for this query (0 when nothing matched). */
  pages: number;
  /** Total number of characters for this query. */
  total: number;
}

export interface ListParams {
  page: number; // zero-based
  query: string;
  signal?: AbortSignal;
}

export interface UniverseAdapter {
  list(params: ListParams): Promise<CharacterPage>;
  /** Total characters in the universe, shown on the hub's progress ring. */
  count(): Promise<number>;
}

export interface UniverseTheme {
  id: string;
  name: string;
  /** Name of the data source, shown in the universe header. */
  api: string;
  /** Second half of the stats line, after "N of M collected · ". */
  tagline: string;
  color: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    surface: string;
    ink: string;
    inkMuted: string;
    onPrimary: string;
  };
  type: {
    display: string;
    transform: "none" | "uppercase";
    tracking: string;
    weight: number;
  };
  /** Layered CSS background. Also what floods the screen when the portal opens. */
  backdrop: string;
  planet: {
    size: number;
    sphere: string;
    glow: string;
    ring: string;
    /** `rev` is revolutions per orbit tick, `phase` the starting angle in radians. */
    orbit: { rx: number; ry: number; rev: number; phase: number };
  };
  emblem: { box: CSSProperties; inner: CSSProperties; text: string };
  card: {
    box: CSSProperties;
    well: CSSProperties;
    img: CSSProperties;
    placeholder: CSSProperties;
    name: CSSProperties;
    meta: CSSProperties;
    /** Hover layer (holo / glare / halftone). Reads --mx, --my and --h. */
    hover: CSSProperties;
  };
  motion: {
    /** Signature card entry. */
    duration: number;
    easing: string;
    stagger: number;
    /** Entry order for each group of six cards. */
    order: number[];
    hidden: (index: number) => string;
    blur: boolean;
    portal: "circle" | "diagonal";
  };
  particle: { shape: "spark" | "drop" | "burst"; colors: string[] };
}

export interface Universe {
  theme: UniverseTheme;
  adapter: UniverseAdapter;
  /** Prefix for image alt text, e.g. "Pixel sprite of ". */
  altPrefix: string;
}
