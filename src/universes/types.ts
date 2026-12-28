import type { CSSProperties } from "react";

/** A character (or any section's entry), normalised from whatever shape the universe's API returns. */
export interface Character {
  id: string;
  name: string;
  image: string | null;
  meta: string[];
  /** Secondary line under the meta, e.g. the Japanese name. */
  extra?: string;
  /** House, type or colour (can drive `card.tint`). */
  group?: string;
  /** Status or category reported by the API (can drive `card.stamp` or the kicker). */
  status?: string;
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

interface TextSlot<Args extends unknown[]> {
  text: (...args: Args) => string | null;
  style: CSSProperties;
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
    /** Second script font, e.g. for Japanese names. */
    alt?: string;
    /** Title size multiplier for very wide or narrow faces. */
    scale?: number;
  };
  /** Extra treatment for the universe title. */
  titleFx?: CSSProperties;
  /** Layered CSS background. Also what floods the screen when the portal opens. */
  backdrop: string;
  planet: {
    size: number;
    sphere: string;
    glow: string;
    ring: string;
    /** Orbit ellipse and starting angle (radians). All worlds share one period. */
    orbit: { rx: number; ry: number; phase: number };
  };
  emblem: { box: CSSProperties; inner: CSSProperties; text: string };
  card: {
    box: CSSProperties;
    /** Per-character colour, available to the card's styles as var(--tint). */
    tint?: (character: Character) => string;
    /** Line above the image well. */
    kicker?: TextSlot<[character: Character, index: number]>;
    well: CSSProperties;
    img: CSSProperties;
    /** Fill the space around a `contain` image with a blurred copy of it. */
    ambient?: boolean;
    /** Layer baked over the image (e.g. scanlines). */
    imgOverlay?: string;
    /** Overlay on the well, e.g. a DECEASED stamp. */
    stamp?: TextSlot<[character: Character]>;
    name: CSSProperties;
    meta: CSSProperties;
    extra?: CSSProperties;
    /** Themed state for characters without an image (or whose image fails). */
    empty: {
      kind: "initials" | "reticle" | "kana";
      box: CSSProperties;
      text?: CSSProperties;
      caption?: { text: string; style: CSSProperties };
    };
    /** Hover layer (holo / glare / scanline / lantern). Reads --mx, --my and --h. */
    hover: CSSProperties;
    /** Hover layer under reduced motion, when the normal one animates. */
    hoverReduced?: CSSProperties;
  };
  motion: {
    /** Signature card entry. */
    duration: number;
    easing: string;
    stagger: number;
    /** Entry order: a pattern repeated per group, or a function of (index, count). */
    order: number[] | ((index: number, count: number) => number);
    hidden: (index: number) => string;
    /** Resting transform after the entry (default: none). */
    rest?: (index: number) => string;
    /** Filter at the start of the entry. */
    filterFrom?: string;
    transformOrigin?: string;
    portal: "circle" | "diagonal" | "slit" | "tide" | "pixel" | "doors";
    portalDuration?: number;
    portalEasing?: string;
  };
  particle: {
    shape: "spark" | "drop" | "burst" | "streak" | "coin";
    colors: string[];
  };
}

export interface Universe {
  theme: UniverseTheme;
  adapter: UniverseAdapter;
  /** Prefix for image alt text, e.g. "Pixel sprite of ". */
  altPrefix: string;
  /** Detects images the source serves as a stand-in for "no image". */
  isPlaceholderImage?: (img: HTMLImageElement) => boolean;
  /** What else there is to browse here besides characters. */
  sections?: SectionSource[];
}

/** An extra section of a world, e.g. its locations. */
export interface SectionSource {
  /** Used in the URL and as the favourites key. */
  id: string;
  label: string;
  adapter: UniverseAdapter;
  altPrefix: string;
  /** Credit, when the data isn't from the world's main source. */
  credit?: Pick<UniverseTheme, "api" | "tagline">;
  /** Landscape cards, twice as wide as a character's. */
  wide?: boolean;
  /** Overrides on top of the world's card style. */
  card?: Partial<UniverseTheme["card"]>;
}
