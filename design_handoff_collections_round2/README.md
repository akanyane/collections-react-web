# Handoff: Collections — Round 2 (Star Wars + One Piece)

## Overview
This round adds two universes to the live Collections app (round 1: Multiverse Hub + `UniverseTheme` contract, Pokémon + Rick and Morty):
- **Star Wars** moves from a coming-soon signal to a real planet. Data: akabab/starwars-api (87 characters).
- **One Piece** is a new world. Data: onepieceapi.com (~690 characters).

The hub goes from 2 worlds to 4. The orbits are now **locked**, so worlds can never cross, and labels hide when they would collide.

## About the design files
`Collections Hub v2.dc.html` is an **HTML design reference**, not production code. Open it in a browser with `support.js` next to it. Recreate it in the existing stack (React 19 + TS + Vite + Tailwind 4 + Motion), following the round-1 architecture (`src/universes/<id>/theme.ts + adapter.ts + Emblem.tsx`). Every exact value is in the `THEMES` constant in the file's script and is repeated below.

Artboards:
- **2a**: Hub desktop 1440×900 with 4 worlds. Click Star Wars or One Piece to see their portal and the arrival card entry.
- **2b**: Hub mobile 390×844 with 4 worlds + 3 signals on the arc.
- **2c**: Contract additions, plus a full theme sheet for each new world: colours + live contrast checks, type, sample card (hover), image states, signature entry (Replay), portal, particles.
- **2d**: Motion spec for round 2.

Tweaks (props): `reducedMotion`, `orbitSpeed`, `showSignals`, and `opLuffyImage`, `opZoroImage`, `opRobinMangaImage`. Paste real `image_url` values from onepieceapi.com into these to preview the One Piece image treatment. The API blocks cross-origin requests from the design tool, so it couldn't be fetched there. A B&W manga URL in `opRobinMangaImage` shows the manga case.

**Fidelity: high.** Use the exact values.

## Constraints honoured
- No official logos, fonts or marks. Emblems are pure CSS: Star Wars is a hologram projector disc, One Piece is a compass/log-pose bulb with a needle. There is no Jolly Roger and no saga logo or typeface.
- Animations use `transform`, `opacity`, `filter` and `clip-path` only. Box-shadows are static.
- Every new animation has a reduced-motion version (see Motion).

---

## Contract additions (all optional, backwards-compatible)
```ts
interface UniverseTheme {
  // …round 1 fields…
  source: { adapter: string; image: 'pixel' | 'portrait' | 'mixed' | 'none' };
  type: {
    display: string; transform: 'none' | 'uppercase'; tracking: string; weight: number;
    alt?: string;          // second script font (One Piece: Japanese names)
    scale?: number;        // title size multiplier (Michroma is extended → 0.56)
  };
  titleFx?: React.CSSProperties;  // extra title treatment (Star Wars crawl tilt)
  card: {
    // …round 1…
    kicker?: (c: Character, i: number) => string;  // line above the well
    stamp?: (c: Character) => string | null;        // status overlay
    empty: 'initials' | 'reticle' | 'kana';         // themed no-image state
    hover: 'holo' | 'glare' | 'halftone' | 'scanline' | 'lantern';
  };
  motion: {
    // …round 1…
    order: 'linear' | 'scatter' | 'center-out';
    rest?: (i: number) => string;   // resting transform after entry
    filterFrom?: string;            // filter at entry start
    portal: 'circle' | 'diagonal' | 'slit' | 'tide';
    portalDuration?: number; portalEasing?: string;
  };
}
```

## Hub: locked orbits (changes round-1 behaviour)
All live worlds now share **one period (48s per revolution)**, with phases 90° apart. Worlds keep a constant angular separation, so they can never overlap, even on neighbouring ellipses.

| World | rx / ry | Phase | Planet size | Ring |
|---|---|---|---|---|
| Pokémon (unchanged orbit) | 300 / 95 | φ = 0.5 rad | 84 | `#FFCB05` |
| **One Piece** | **385 / 122** | φ + π | 76 | `#D9A441` |
| Rick and Morty (unchanged orbit) | 470 / 150 | φ + π/2 | 72 | `#97CE4C` |
| **Star Wars** | **600 / 195** (former Marvel slot) | φ + 3π/2 | 68 | `#59C8FF` |
| Signals: Studio Ghibli, Harry Potter, Digimon | 690 / 250, dashed | 1.2 / 3.3 / 5.4 | 22 | — |

Signals have a 90s period. Position: `a = phase + t·2π/period`, `x = 720 + cos(a)·rx`, `y = 470 + sin(a)·ry`.

Static orbit rings (1px): 600×190, **770×244 (new)**, 940×300, 1200×390, plus the dashed 1380×500.

**Label rule.** The label box is 200×96 for worlds and 170×40 for signals, 24px from the planet edge.
1. Place it on the outer side (right when x ≥ 720, left otherwise).
2. If it would leave the 1440 artboard, move it to the other side.
3. Hide it (`visibility: hidden`) if the box meets the core text block (720±260, 470±78) or any other live world's circle.
4. A hovered or focused world always shows its label and goes to z-index 40.

**Mobile arc.** Order: `ghibli · pokemon · onepiece · rickmorty · starwars · harrypotter · digimon`. Bodies are 24° apart, the focused world rotates to the top, and anything past ±80° is hidden. World planets are 40px, signals 14px dashed.

---

## Star Wars: "Targeting HUD / hologram"
**Concept:** a ship HUD and holoprojector. Cold cyan light, corner brackets, scanlines, plus a gold accent from the opening crawl and a saber-red accent.

### color (contrast measured)
| token | hex |
|---|---|
| primary | `#59C8FF` (hologram cyan) |
| secondary | `#E8C25A` (crawl gold) |
| accent | `#FF4A3D` (saber red) |
| bg | `#03060A` |
| surface | `#0A1420` |
| ink | `#E6F4FF` |
| inkMuted | `#8FA9BF` |
| onPrimary | `#03060A` |

ink/bg ≈ 18.6:1 (AAA) · inkMuted/bg ≈ 8.2:1 (AAA) · onPrimary/primary ≈ 10.9:1 (AAA). The sheet in 2c computes these live.

### type
Display **Michroma** (Google Fonts), uppercase, tracking `0.14em`, weight 400, `scale: 0.56` because the face is very wide. World title (`titleFx`): `transform: perspective(700px) rotateX(16deg); transform-origin: 0% 100%; color: #E8C25A`, a nod to the crawl. Card names: Michroma 12px, +0.06em, line-height 1.3. Meta: Plex Mono 11px uppercase `#8FA9BF`.

### backdrop
```css
radial-gradient(circle at 1px 1px, rgba(230,244,255,.55) .6px, transparent 1.1px) 0 0/37px 41px,
radial-gradient(circle at 1px 1px, rgba(230,244,255,.35) .5px, transparent 1px) 13px 17px/53px 59px,
linear-gradient(rgba(89,200,255,.07) 1px, transparent 1px) 0 0/100% 48px,
radial-gradient(ellipse at 50% 120%, rgba(89,200,255,.3), transparent 55%),
radial-gradient(ellipse at 90% -10%, rgba(232,194,90,.14), transparent 50%),
#03060A
```
(two star fields at offset primes + HUD horizontal rules + hologram glow from below)

### planet
- sphere: dusk desert world lit by two suns.
  ```css
  radial-gradient(circle at 70% 30%, rgba(255,240,210,.5) 0, transparent 20%),
  repeating-linear-gradient(-14deg, rgba(20,12,8,0) 0 9px, rgba(20,12,8,.16) 9px 13px),
  radial-gradient(circle at 32% 28%, #F4E3C1 0%, #C9A27A 30%, #7A5A44 60%, #2B1E18 88%, #0D0806 100%)
  ```
- glow `rgba(89,200,255,.38)` · ring `#59C8FF` · orbit as in the hub table.
- Shared shading: `inset -0.16s -0.2s 0.35s rgba(0,0,0,.65), 0 0 0.8s glow`.

### emblem (34px, CSS only)
A circle with `repeating-radial-gradient(circle, #59C8FF 0 1.5px, transparent 1.5px 5px)`, `box-shadow: 0 0 14px rgba(89,200,255,.7)`, crossed by a 2px `#E6F4FF` scan line with a cyan glow.

### card
- **box:** 8 corner-bracket layers (each `linear-gradient(#59C8FF,#59C8FF)`, `16px 2px` and `2px 16px` at each corner, no-repeat) over `linear-gradient(180deg,#0B1726,#04080D)`. Border `1px solid rgba(89,200,255,.18)`, radius 3, shadow `0 24px 50px -24px rgba(89,200,255,.45)`, padding 10, gap 6.
- **kicker:** `HOLO-ID 001` (zero-padded id), Plex Mono 10px, `.22em`, `#59C8FF`.
- **well:** radius 2, `radial-gradient(ellipse at 50% 115%, rgba(89,200,255,.5), transparent 60%), #06101A`, inset 1px cyan hairline.
- **image (mixed source):**
  - Always `background-size: cover; background-position: 50% 18%`, because the images are vertical (~3:4, sometimes ~1:2) and top-weighting keeps faces in frame.
  - Bake scanlines over the photo: `repeating-linear-gradient(0deg, rgba(3,6,10,.22) 0 1px, transparent 1px 3px)`.
  - Transparent PNGs (C-3PO, R2-D2) float on the well's projector glow with no special casing.
  - **Fandom/Wikia CDN:** set `referrerPolicy="no-referrer"` on `<img>` (or a page-level `<meta name="referrer" content="no-referrer">`), otherwise hotlinks can fail.
- **empty: `reticle`** (records without an image, ~25%): crosshair (1px cyan lines at 35% alpha), range rings `repeating-radial-gradient(circle, transparent 0 22px, rgba(89,200,255,.22) 22px 23px)` and faint scanlines. Centered: initials in Michroma 28px `#59C8FF` with a cyan text-shadow, and a caption `NO HOLORECORD` (Plex Mono 9px, .22em, `#8FA9BF`). Use it when `image` is null **and** on `img.onerror`.
- **hover: `scanline`.** A layer 200% tall (top −100%):
  ```css
  repeating-linear-gradient(0deg, rgba(111,211,255,0) 0 2px, rgba(111,211,255,.16) 2px 3px),
  linear-gradient(180deg, transparent 42%, rgba(111,211,255,.28) 50%, transparent 58%)
  ```
  It uses `mix-blend-mode: screen` and `animation: translateY(0 → 50%) 2.2s linear infinite`, with opacity tied to hover (300ms). Shared tilt as in round 1.

### motion
- **Signature entry, "Holo materialise":**
  - from `scaleY(.03) scaleX(1.08)`, `filter: brightness(2.6) blur(3px)`, opacity 0 → `none`
  - 560ms `cubic-bezier(.16,1,.3,1)`
  - **center-out** order: delay = `|i − (n−1)/2| × 70ms`
- **Portal, `slit`:**
  1. A 2px `#59C8FF` beam (glow `0 0 24px #59C8FF, 0 0 4px #fff`) spans the screen at the planet's y. It grows `scaleX(0 → 1)` from the planet's x in 380ms `cubic-bezier(.2,.8,.2,1)`.
  2. The backdrop is revealed with `clip-path: inset(y 0 (H−y) 0) → inset(0)` over 750ms `cubic-bezier(.7,0,.15,1)`.
  3. At the same time the beam goes `scaleY(30)` and fades out (700ms).

  Return: the clip closes over 650ms `cubic-bezier(.5,0,.2,1)`.
- **particle:** hyperspace streaks, 30×3px rounded bars, colours `#59C8FF #E6F4FF #E8C25A #FF4A3D`.

### data → card
`kicker = HOLO-ID {id}` · `name` · `meta = {Species} · {Homeworld}` (capitalise the API's lowercase values). Gender and affiliations go to the detail view (next round).

---

## One Piece: "Wanted poster on a treasure map"
**Concept:** the only **light** world. The portal "tide" floods dark space with parchment. The backdrop is aged paper with compass rhumb lines. Every card is a wanted poster with the bounty in Berries and the Japanese name.

### color
| token | hex |
|---|---|
| primary | `#B3261E` (pirate red) |
| secondary | `#D9A441` (straw / gold) |
| accent | `#1F6F78` (sea) |
| bg | `#E6D3AC` (parchment) |
| surface | `#F2E6C9` |
| ink | `#2A1A0E` |
| inkMuted | `#5E4630` |
| onPrimary | `#FFF5E1` |

ink/bg ≈ 11.6:1 (AAA) · inkMuted/bg ≈ 6.1:1 (AA) · onPrimary/primary ≈ 6.4:1 (AA). The sheet computes these live.

### type
- Display **Rye** (woodtype slab, Google Fonts), transform none, tracking `0.02em`, weight 400, `scale: 0.9`.
- `type.alt` **Zen Antique** for Japanese names.
- On cards: `WANTED` kicker in Rye 28px (.06em), name in Rye 15px uppercase, bounty in Rye 14px, Japanese name in Zen Antique 12px `#5E4630`.

### backdrop
```css
repeating-conic-gradient(from 0deg at 82% 26%, rgba(42,26,14,.14) 0deg .35deg, transparent .35deg 11.25deg),
radial-gradient(ellipse at 14% 88%, rgba(120,72,30,.28), transparent 45%),
radial-gradient(ellipse at 92% 6%, rgba(120,72,30,.2), transparent 40%),
radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(80,45,15,.38) 100%),
#E6D3AC
```
(32 rhumb lines from a compass point + stains + burnt-edge vignette)

### planet
- sphere: ocean world with two islands and a red meridian band (a "Red Line" nod).
  ```css
  linear-gradient(100deg, transparent 47%, rgba(179,38,30,.85) 47% 51%, transparent 51%),
  radial-gradient(circle at 64% 66%, #D8C285 0 6%, transparent 6.5%),
  radial-gradient(circle at 36% 44%, #D8C285 0 4%, transparent 4.5%),
  radial-gradient(circle at 30% 28%, #BDF0F0 0%, #3FB6C2 26%, #1F6F78 58%, #0B2E35 86%, #041417 100%)
  ```
- glow `rgba(63,182,194,.42)` · ring `#D9A441`.

### emblem (34px, CSS only)
A glass bulb (`radial-gradient(circle at 35% 30%, #FFF, #F2E6C9 30%, #CDB98C)`) with a 2px `#2A1A0E` border and a 2px `#D9A441` outer ring. Inside, a 4×24 needle (`linear-gradient(#B3261E 50%, #2A1A0E 50%)`) rotated 35°.

### card: wanted poster
- **box:** padding `12px 12px 10px`, centered column.
  - background: `radial-gradient(ellipse at 20% 15%, rgba(120,72,30,.18), transparent 40%), radial-gradient(ellipse at 85% 90%, rgba(120,72,30,.24), transparent 45%), linear-gradient(180deg,#F3E5C4,#E3CC9B)`
  - radius 2
  - shadow `inset 0 0 0 1px rgba(42,26,14,.28), inset 0 0 28px rgba(120,72,30,.38), 0 18px 30px -14px rgba(0,0,0,.55)`
- **Order inside:** `WANTED` → well → NAME → `฿ 3,000,000,000 —` → `モンキー・D・ルフィ`
- **well:** full width, `2px solid #2A1A0E`, bg `#E9D8B4`.
- **image (colour screenshots AND B&W manga):**
  - `cover`, `background-position: 50% 20%`. The images are tall (1:2–2:3, full body), so the top weighting keeps the face.
  - `filter: sepia(.28) contrast(1.06) saturate(.9); mix-blend-mode: multiply`.
  - Multiply makes a manga panel's white paper become the poster's parchment, and colour frames pick up a printed-ink feel. One treatment covers both, with no B&W detection needed.
- **stamp:** if `status === 'Deceased'`, show `DECEASED` (Rye 20px, `#B3261E`, 3px border, rotated −14°, `multiply`, opacity .9) centered on the well.
- **empty: `kana`:** the Japanese name set vertically (`writing-mode: vertical-rl; text-orientation: upright; white-space: nowrap`, Zen Antique, starting at 26px or 18px on small cards and **shrunk to fit at runtime**: decrease the font size until `scrollHeight <= clientHeight`, minimum 9px; re-run after `document.fonts.ready` and on resize) on an ink wash (`radial-gradient(ellipse at 50% 55%, rgba(42,26,14,.18), transparent 65%)` + 6px vertical paper fibres), with the caption `NO PORTRAIT` in Plex Mono 9px.
- **No bounty:** meta shows `No bounty on record`. Multiple bounties: use the highest `is_active` amount; if none is active, use the highest overall.
- **hover: `lantern`:** `radial-gradient(circle at var(--mx) var(--my), rgba(255,226,160,.95) 0%, rgba(255,200,120,.4) 25%, transparent 55%)` with `mix-blend-mode: soft-light`, plus the shared tilt.

### motion
- **Signature entry, "Posted":**
  - from `translateY(-48px) rotate(θ)`, θ cycling `[-9, 7, -6, 8, -7, 6]°`
  - `transform-origin: 50% 0%` (pinned at the top)
  - settles at rest `rotate([-1.2, .8, -.6, 1, -.9, .7]°)`
  - 820ms `cubic-bezier(.34,1.9,.5,1)` (one overshoot swing)
  - stagger 85ms, scatter order `[1,3,0,5,2,4]`
- **Portal, `tide`:** a `clip-path: polygon()` with 9 wave points at x = 0, 12.5 … 100% and amplitude ±4%, plus the two bottom corners at 116%.
  - Closed: crest line at 112%.
  - Open: at −12%, with high/low points swapped so the crests roll as they rise.
  - 950ms `cubic-bezier(.45,0,.2,1)`. Gold event-horizon ring on the planet, as in round 1.
- **particle:** gold coins + paper, 18px circles with a 2px ink inner ring, colours `#D9A441 #B3261E #F2E6C9 #1F6F78`.

### data → card
`name.en` (fallback `romaji`, then `jp`) · `meta` = bounty formatted `฿ {amount.toLocaleString('en-US')} —` · `extra = name.jp` · `stamp` from `status`. Age, height, blood type and birthday go to the detail view (next round).

---

## Motion summary (round 2)
| Interaction | Timing | Easing | Reduced motion |
|---|---|---|---|
| Locked orbits | 48s/rev worlds, 90s signals | linear | frozen |
| SW holo materialise | 560ms, stagger 70 center-out | (.16,1,.3,1) | opacity 220ms, 30ms stagger |
| SW portal slit | beam 380 → open 750 | (.2,.8,.2,1) / (.7,0,.15,1) | 250ms crossfade |
| SW scanline hover | 2.2s loop, 300ms fade | linear | static scanlines |
| OP posted | 820ms, stagger 85 scatter | (.34,1.9,.5,1) | opacity only, rest tilt kept |
| OP portal tide | 950ms | (.45,0,.2,1) | 250ms crossfade |
| OP lantern hover | 300ms fade | ease | light only, no tilt |
| Image fallback | 200ms crossfade | ease-out | instant |

Arrival timing: the phase goes `open` at +380ms and `arrived` at +300ms + portal duration, so Star Wars arrives at 1050ms and One Piece at 1250ms.

## Assets
- Star Wars images come from the `image` field (Fandom CDN, `vignette.wikia.nocookie.net`) and need `referrerPolicy="no-referrer"`. Handle `onerror` with the reticle state.
- One Piece images come from `image_url` (anime screenshots and some manga panels). Handle null with the kana state.
- No other assets: planets, emblems, frames and textures are all CSS.

## Files
- `Collections Hub v2.dc.html`: round-2 prototype (hub with 4 worlds, mobile, theme sheets, motion)
- `support.js`: the runtime needed to open the prototype
