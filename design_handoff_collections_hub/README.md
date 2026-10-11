# Handoff: Collections — Multiverse Hub + Universe Theme System (Round 1)

## Overview
Collections is a web app for exploring and collecting characters from fictional universes (today: Pokémon via PokéAPI, Rick and Morty via the Rick and Morty API; next: Star Wars, Marvel, Studio Ghibli, Harry Potter, Digimon).

Round 1 covers:
1. **Universe theme contract**: the tokens a universe must provide, so adding one = one theme file + one API adapter.
2. **Multiverse Hub (home)**: a star map where each universe is a planet in orbit. A progress ring shows how much of it the user has collected. Clicking a planet "travels" into it through a portal transition.
3. **Motion spec** for hub + portal + card entry/hover.

Listing, character detail, collection/favorites, navigation (⌘K/dock) and the empty, loading and error states come in later rounds.

## About the Design Files
`Collections Hub.dc.html` is a **design reference built in HTML**: a working prototype of the intended look and behavior, not production code. Open it in a browser (keep `support.js` next to it). Recreate it in the target stack: **React 19 + TypeScript + Vite + Tailwind CSS 4 + Motion (Framer Motion)**, using the View Transitions API where noted. The prototype's logic class (`class Component` inside the file) contains every theme value, timing and easing in plain JS. Treat it as the source of truth for exact numbers.

The canvas has 4 artboards:
- **1a**: Hub, desktop 1440×900 (interactive: hover slows the orbit, click travels, "Back to the hub" returns)
- **1b**: Hub, mobile 390×844 (swipe or ‹ › to orbit, "Enter universe" travels)
- **1c**: Theme contract (table + TS interface) and the 3 themes applied (Pokémon, Rick and Morty, Marvel as the hypothetical proof). Each shows its colors with live contrast checks, display type, a sample card (hover = tilt + foil), the signature entry animation (Replay) and the portal/particle tokens.
- **1d**: Motion spec table.

Prototype props (Tweaks): `reducedMotion` (boolean), `orbitSpeed` (0–4), `showSignals` (shows or hides coming-soon worlds).

## Fidelity
**High-fidelity.** Colors, type, sizes, timing and easing are final for this round. Recreate them exactly.

---

## Architecture recommendation: pluggable universes
```
src/universes/
  types.ts                 // UniverseTheme + UniverseAdapter interfaces
  registry.ts              // [pokemon, rickmorty, marvel?] -> drives hub, nav, routes
  pokemon/   theme.ts  adapter.ts  Emblem.tsx
  rickmorty/ theme.ts  adapter.ts  Emblem.tsx
  marvel/    theme.ts  adapter.ts  Emblem.tsx   // hypothetical
```
- `adapter.ts` normalises each API into `{ id, name, image, imageKind: 'pixel'|'portrait'|'none', meta: string[] }` and exposes `list(page)`, `search(q)`, `get(id)`.
- At runtime, apply the active theme as CSS custom properties on a `[data-universe]` root (e.g. `--u-primary`, `--u-bg`, `--u-display`). Tailwind 4 `@theme` can map utilities to these vars. Motion values (`enter`, `stagger`, `easing`) are read from the theme object in JS.
- The hub is neutral and never themed. Only routes under `/u/:universeId` get `data-universe`.

### UniverseTheme interface
```ts
export interface UniverseTheme {
  id: string;
  name: string;
  source: { adapter: string; image: 'pixel' | 'portrait' | 'none' };
  color: { primary: string; secondary: string; accent: string; bg: string; surface: string; ink: string; inkMuted: string; onPrimary: string };
  type: { display: string; transform: 'none' | 'uppercase'; tracking: string; weight: number };
  backdrop: string; // CSS background layers
  planet: { sphere: string; glow: string; ring: string; orbit: { rx: number; ry: number; period: number; phase: number } };
  card: { radius: string; border: string; shadow: string; frame: string; well: string; imageRendering: 'pixelated' | 'auto'; hover: 'holo' | 'glare' | 'halftone' };
  motion: { enter: { from: Keyframe; to: Keyframe }; duration: number; easing: string; stagger: number; order: 'linear' | 'scatter'; portal: 'circle' | 'diagonal' };
  particle: { shape: 'spark' | 'drop' | 'burst'; colors: string[] };
  emblem: React.ReactNode;
}
```
Rules: `ink/bg` and `onPrimary/primary` must be ≥ 4.5:1 (AA). The display font is used **only** for titles and card names. Body text is always Manrope.

---

## Shared (hub / neutral) tokens
| Token | Value |
|---|---|
| Space bg | `#05050A` (artboard), page `#0C0C11`, panels `#111118`, code `#08080C` |
| Hub nebula | `radial-gradient(ellipse 55% 45% at 50% 52%, rgba(130,120,255,.10), transparent 70%), radial-gradient(ellipse 35% 28% at 84% 14%, rgba(255,120,200,.06), transparent 70%), #05050A` |
| Ink | `#F2EFE8` (primary), `#C9C6D6` (secondary), `#B8B5C4` (body), `#8E8C9C` (muted labels) |
| Hairlines | `rgba(242,239,232,.07–.16)` |
| Fonts | Display: **Instrument Serif** (400, italic for wordmark). Labels/data: **IBM Plex Mono** 400/500. Body: **Manrope** 400/500/700/800 |
| Label style | Mono 11–13px, uppercase, letter-spacing .14–.24em |
| Radii | Pills 999px, panels 24px, code block 16px, swatches 8px |
| Min hit target | 44px (mobile buttons 52px) |

Google Fonts: `Instrument Serif (ital 0,1) · IBM Plex Mono 400,500 · Manrope 400,500,700,800 · Lilita One · Rubik Wet Paint · Anton`.

## Universe themes (exact values)

### Pokémon (live, PokéAPI, pixel sprites)
- color: primary `#CC2A0B`, secondary `#FFCB05`, accent `#3DD6FF`, bg `#0B1026`, surface `#161D45`, ink `#F4F6FF`, inkMuted `#A9B1DA`, onPrimary `#FFFFFF`
- type: Lilita One, none, 0.01em, 400
- backdrop: `radial-gradient(circle at 1px 1px, rgba(255,203,5,.16) 1px, transparent 1.6px) 0 0/22px 22px, radial-gradient(ellipse at 78% -10%, rgba(204,42,11,.55), transparent 60%), radial-gradient(ellipse at 4% 110%, rgba(61,214,255,.26), transparent 55%), #0B1026`
- planet: size 84, sphere `radial-gradient(circle at 32% 28%, #FFF7C9 0%, #FFCB05 24%, #E5590F 58%, #6B1306 88%, #2A0702 100%)`, glow `rgba(255,190,40,.42)`, ring `#FFCB05`, orbit rx 300 / ry 95 / phase 0.5
- card: bg `linear-gradient(160deg,#FFF6CF,#FFE27A)`, border `4px solid #FFCB05`, radius 16, shadow `0 0 0 2px #1A1D4A, 0 22px 40px -12px rgba(0,0,0,.6)`, ink `#1A1D4A`. The image well is a radial sky disc (`#FFFFFF → #D6ECFF → #A9CFF2`) with a 2px `#1A1D4A` border and radius 10, holding a **pixelated** sprite at 92% (`image-rendering: pixelated`). Name Lilita One 21px, meta Plex Mono 11px `#3A3F75`.
- hover: holographic foil, `mix-blend-mode: color-dodge`, a radial glare at the cursor plus a rainbow band (`rgba(255,0,170,.38) / rgba(0,230,255,.38) / rgba(255,240,0,.38)`, 115°, bg-size 220%, position follows cursor)
- motion: **Card deal**, from `perspective(900px) rotateY(-100deg) translateZ(-40px)`, opacity 0 → none. 620ms `cubic-bezier(.34,1.56,.64,1)`, stagger 70ms, linear order
- portal: circle iris from the planet, gold event-horizon ring
- particle: sparks `#FFCB05 #FFFFFF #3DD6FF #CC2A0B`
- emblem: 34px circle, split red/navy/white, center dot, 2px `#FFCB05` halo

### Rick and Morty (live, Rick and Morty API, square portraits)
- color: primary `#97CE4C`, secondary `#00B5CC`, accent `#F0E14A`, bg `#04100D`, surface `#0C1F19`, ink `#EAFFD0`, inkMuted `#9DBF8A`, onPrimary `#04100D`
- type: Rubik Wet Paint, none, 0, 400
- backdrop: `radial-gradient(circle at 76% 28%, rgba(151,206,76,.38), transparent 38%), radial-gradient(circle at 16% 84%, rgba(0,181,204,.26), transparent 42%), repeating-radial-gradient(circle at 76% 28%, rgba(151,206,76,.07) 0 2px, transparent 2px 26px), #04100D`
- planet: size 72, swirl conic + green sphere, glow `rgba(151,206,76,.45)`, ring `#97CE4C`, orbit rx 470 / ry 150 / phase 2.5
- card: bg `linear-gradient(180deg,#0E2620,#081712)`, border `2px solid #97CE4C`, radius `28px 10px 28px 10px`, shadow `0 0 0 1px rgba(151,206,76,.2), 0 0 28px rgba(151,206,76,.28)`. Well radius `22px 6px 22px 6px`, portrait `cover`. Name Manrope 800 16px, meta Plex Mono 11px `#9DBF8A`.
- hover: portal-green glare (`screen`, radial `rgba(151,206,76,.5)` → `rgba(0,181,204,.18)` at the cursor)
- motion: **Portal pop**, from `scale(.15) rotate(-30deg)` + `blur(10px)`. 700ms `cubic-bezier(.22,1.5,.36,1)`, stagger 55ms, **scatter order** `[2,0,4,1,5,3]`
- portal: circle iris, green ring (optional WebGL noise-displaced edge, with this circle as fallback)
- particle: goo drops `#97CE4C #00B5CC #F0E14A #EAFFD0`
- emblem: 34px conic swirl disc with glow

### Marvel (hypothetical, proves the system scales; no API, image placeholders)
- color: primary `#D81E24`, secondary `#FFD400`, accent `#2A6FDB`, bg `#120808`, surface `#F3ECDC`, ink `#F7F1E3`, inkMuted `#C9B9A6`, onPrimary `#FFFFFF`
- type: Anton, uppercase, 0.01em, 400
- backdrop: red halftone dots 10px + `radial-gradient(ellipse at 85% 0%, rgba(216,30,36,.45), transparent 55%)` + `linear-gradient(160deg,#2A0A0A,#120808)`
- planet: size 64, red sphere with 7px halftone, ring `#FFD400`, orbit rx 600 / ry 195 / phase 4.3
- card: comic panel, bg `#F3ECDC`, border `4px solid #0A0A0A`, radius 2, shadow `7px 7px 0 #D81E24`. Well is yellow halftone with a 3px black border. Name Anton 21px uppercase, meta Plex Mono 11px `#5B4E3E`.
- hover: red halftone flash masked to the cursor (`multiply`)
- motion: **Panel slam**, from `translateY(-70px) rotate(±4deg) scale(1.12)` (alternating sign). 380ms `cubic-bezier(.2,.9,.25,1.3)`, stagger 80ms
- portal: **diagonal panel wipe**, `polygon(-30% 0, -30% 0, -60% 100%, -60% 100%)` → `polygon(-30% 0, 160% 0, 130% 100%, -60% 100%)`
- particle: comic bursts `#D81E24 #FFD400 #2A6FDB #F7F1E3`
- emblem: red block, white Anton "M" 22px

Coming-soon signals (Star Wars, Studio Ghibli, Harry Potter, Digimon): 22px dashed circles `rgba(242,239,232,.45)` on an outer orbit rx 690 / ry 250, not interactive. Hover shows "signal detected · coming soon".

---

## Screen: Hub (desktop, 1a)
- Artboard 1440×900, center CX=720, CY=470.
- **Starfield**: 190 deterministic stars (0.5–2.2px, opacity .15–.9, a few with glow), cursor parallax ±12px (lerp 0.05/frame).
- **Orbit rings** (static ellipses, 1px): 600×190, 940×300, 1200×390 at `rgba(242,239,232,.07–.10)`, plus an outer dashed 1380×500.
- **Core** (z 10): halo 520px radial `rgba(242,239,232,.09)`. "MULTIVERSE HUB" mono 12 / .24em `#8E8C9C`, "Collections" Instrument Serif italic 84px `#F2EFE8`, "{total} characters collected across {n} worlds" Instrument Serif 22px `#C9C6D6`.
- **Planet**: sphere (see themes) with `inset -0.16s -0.2s 0.35s rgba(0,0,0,.65)` shading and outer glow `0 0 0.8s glow`. Progress ring: an SVG circle r = size/2 + 8, track `rgba(242,239,232,.16)` 1.5px, progress = theme ring color, 3px, round cap, starting at 12 o'clock, `collected/total`.
- **Planet label**: name (mono 12 uppercase .16em `#C9C6D6`), count "37 / 1,025" (Instrument Serif 30px), "collected" (mono 11 `#8E8C9C`), CTA "Enter universe →" (mono 12, ring color, fades in on hover). The label sits on the **outer side** of the planet. Near the artboard edges (x < 260 or x > 1180) it moves to the inner side so it isn't cut off. It is hidden while the planet passes over the core (|x−CX| < 300 and |y−CY| < 110).
- **Depth**: position `x = CX + cos(a)·rx`, `y = CY + sin(a)·ry`, d = sin(a). Scale `0.72 + 0.38·(d+1)/2`. z-index 30 in front, 5 behind. Behind the core: `brightness(0.5 + 0.5·(d+1))`.
- **HUD**: top-left "COLLECTIONS / HUB"; top-right pill `⌘K  Jump to a universe` (placeholder, nav designed next round); bottom-left legend "3 worlds charted · 4 signals detected".
- **A11y**: planets are `role=button tabIndex=0` with an aria-label like "Pokémon: 37 of 1,025 collected. Enter universe." Focus behaves like hover; Enter or Space travels.

## Screen: Hub (mobile, 1b)
- 390×844. Header "Collections" (Instrument Serif italic 32) + "{n} collected" (mono 12).
- Focused planet 170px at (110,182) with a 206px progress ring. "World 1 of 3" (mono 11), the universe name **in its own display font** at 44px, and the count (Instrument Serif 22).
- Row at y=560: ‹ (52px circle) · **Enter universe** (52px pill, `#F2EFE8` bg, `#0C0C11` text, Manrope 700 16) · › (52px).
- Orbit arc: ellipse center (195,835), rx 250, ry 150. 7 bodies spaced 24° apart, rotating so the focused one sits at the top (520ms `cubic-bezier(.2,.8,.2,1)`). The focused one is scale 1.2 with a 2px outline at 5px offset. Bodies past ±80° are hidden.
- Swipe: horizontal pointer drag > 40px changes focus. Focus change: planet out at scale .6 / opacity 0 in 170ms ease-in, then in over 520ms `cubic-bezier(.34,1.56,.64,1)`.
- The portal opens from (195,267). Arrival shows a 44px back button, the emblem, a 60px title, stats and a 2-column grid of 4 cards (228px rows, 14px gap).

## Interactions & Motion (implement exactly)
| Interaction | Timing | Easing | Notes | Reduced motion |
|---|---|---|---|---|
| Orbit idle | ~60–200s/rev (`rev` per theme × speed) | linear | Motion `useAnimationFrame`, write `transform` directly (no React state per frame). Run one positioning pass at mount. | Frozen at phase positions, no parallax |
| Planet hover/focus | ~250ms | exp. lerp k=4/s; planet scale 1→1.12 (k=10/s) | Orbit slows to 8% speed. CTA fades in over 160ms. | CTA fade only |
| Portal · dive | 0→1000ms | `cubic-bezier(.6,0,.35,1)` | Hub `scale(1→2.6)` from the planet's position, blur 0→8px, opacity →.15. Event-horizon ring (60px, 2px border + glow in the ring color): scale 0→1.4 in 380ms, then ×34 and fades over 900ms `cubic-bezier(.3,.6,.2,1)`. | Skip |
| Portal · open | starts 380ms, lasts 750ms | `cubic-bezier(.7,0,.15,1)` | Universe backdrop revealed with `clip-path: circle(0 → 1900px at planet)` (mobile 1000px), or a diagonal polygon for Marvel. Production: View Transitions API with `::view-transition-new(root)` clip-path keyframes on the route change; this overlay is the fallback. | 250ms crossfade |
| Arrival | starts 1050ms | header 400ms opacity + 600ms `cubic-bezier(.2,.8,.2,1)` translateY 16→0 | Then cards run the theme's signature entry. Delay = order[i] × stagger (Motion variants, `custom=i`). | Opacity 220ms, 30ms stagger |
| Return | 650ms clip close `cubic-bezier(.5,0,.2,1)`; hub zoom-out 700ms `cubic-bezier(.2,.8,.2,1)` | | The clip closes back into the planet's position | 250ms crossfade |
| Card tilt + foil | 180ms follow, 400ms reset `cubic-bezier(.2,.8,.2,1)` | ease-out | `perspective(700px) rotateX((0.5−y)·16°) rotateY((x−0.5)·20°) scale(1.03)`. Write `--mx/--my` (%) and `--h` (0/1) on the tilt element; the hover layer reads them. Pointer devices only. | No tilt, hover layer only |

Respect `prefers-reduced-motion: reduce` (the prototype also has a `reducedMotion` prop for previewing).

## State Management
- `hover: universeId | null` (slows orbit, shows CTA)
- `travel: universeId | null`, `phase: 'idle' | 'zoom' | 'open' | 'arrived' | 'closing'`, with transitions zoom → open (+380ms) → arrived (+1050ms), and back → closing → idle (+720ms)
- `origin: {x,y}` = the planet's position at click (read from the animation loop)
- Mobile: `focusIndex`, `swapping`, plus the same phase machine
- Data: per universe, `collected` (favorites count from storage) and `total` (from the API's `count`). In the prototype these are hard-coded: Pokémon 37/1025, Rick and Morty 12/826, Marvel 0/—.
- In production, travel = a route change to `/u/:id`, wrapped in `document.startViewTransition`.

## Assets
- Pokémon sprites: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/{id}.png` (96px pixel art, render with `image-rendering: pixelated`)
- Rick and Morty portraits: `https://rickandmortyapi.com/api/character/avatar/{id}.jpeg` (square, `object-fit: cover`)
- Marvel: no images (initials placeholders)
- Planets, emblems, starfield and rings are pure CSS. There are no image assets.

## Files
- `Collections Hub.dc.html`: the full prototype (all 4 artboards; the theme objects live in the `THEMES` constant in the script)
- `support.js`: the runtime needed to open the prototype in a browser (not needed for the real implementation)
