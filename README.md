# Zukan 図鑑

*Zukan* is Japanese for an illustrated encyclopedia, the kind you fill in as you collect.

A multiverse of characters to explore and collect. Each fictional universe is a planet orbiting in its galaxy. Pick one and you travel into it through a portal, and the interface takes on that world's palette, type, card frame and motion.

**Live:** https://zukan.akanyane.dev

Universes today:

- **Pokémon** ([PokéAPI](https://pokeapi.co)): pixel sprites on trading-card frames with a holographic foil
- **Rick and Morty** ([Rick and Morty API](https://rickandmortyapi.com)): portraits in neon portal-green frames
- **Star Wars** ([akabab/starwars-api](https://github.com/akabab/starwars-api)): holorecords in a targeting-HUD frame, plus locations, vehicles and organizations from the [Star Wars Databank](https://github.com/lethamburn/starwars-databank-docs)
- **One Piece** ([onepieceapi.com](https://onepieceapi.com)): wanted posters with bounties in Berries, plus Devil Fruits, ships and islands
- **Digimon** ([Digi-API](https://digi-api.com)): artwork on a Digivice's LCD screen
- **Harry Potter** ([Potter DB](https://potterdb.com)): enchanted portraits framed in their house colours, plus spells, potions and movies

Coming soon: Studio Ghibli.

## Features

- **Multiverse hub**: galaxies with their worlds in orbit. Zoom into a galaxy or go straight to a planet; a progress ring shows how much of each world you've collected
- **Portal transitions**: the hub dives into the planet, and the universe opens with a clip-path from it
- **Themed universes**: each one has its own colors, display font, card style and card entry animation
- **Search and pagination**, with the state kept in the URL (`/u/pokemon?q=pika&page=2`)
- **Collection**: favourite characters are saved in the browser, counted on the hub and gathered from every world at `/collection`, with a filter per world and JSON export/import to move it between browsers
- **Responsive**: a separate swipeable hub for mobile
- **Accessible**: keyboard travel, focus states and `prefers-reduced-motion` support

## Getting started

Install [Bun](https://bun.sh), then:

```bash
bun install
bun dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `bun dev` | Start the dev server |
| `bun run build` | Type-check and build for production |
| `bun lint` | Check formatting and lint rules (Biome) |
| `bun format` | Fix formatting and lint issues (Biome) |

## Adding a universe

Every universe is pluggable. The hub, routes and navigation all read from `src/universes/registry.ts`.

```
src/universes/
  types.ts          // UniverseTheme + UniverseAdapter contracts
  registry.ts       // live universes + "coming soon" signals
  paginate.ts       // in-memory search + pagination for sources without them
  pokemon/   theme.ts  adapter.ts
  rickmorty/ theme.ts  adapter.ts
  starwars/  theme.ts  adapter.ts
  onepiece/  theme.ts  adapter.ts
  digimon/   theme.ts  adapter.ts
  harrypotter/ theme.ts  adapter.ts  famous.ts
```

1. **`theme.ts`**: implement `UniverseTheme`. It covers colors (ink/bg and onPrimary/primary must pass WCAG AA), display type, backdrop, the planet (sphere, glow, ring), emblem, card styles and the signature entry motion.
2. **`adapter.ts`**: implement `UniverseAdapter`. `list({ page, query })` normalises the API into `{ id, name, image, meta }`, and `count()` returns the universe's total.
3. **Register it** in `UNIVERSES` and remove it from `SIGNALS`. Pick its `galaxy`: orbits are worked out from how many worlds share it. New galaxies go in `galaxies.ts`.

A world can offer more than characters: list extra `sections` on its registry entry (see `starwars/databank.ts`). Each one brings its own adapter and card tweaks, and gets a tab, a URL, search and favourites.

If the API doesn't send CORS headers, proxy it through our own origin like One Piece does. Add a rewrite in `vercel.json` and an entry in the Vite `proxy` in `vite.config.ts`.

Design references: round 1 (hub + theme system) in [`design_handoff_collections_hub/`](design_handoff_collections_hub/README.md), round 2 (Star Wars + One Piece) in [`design_handoff_collections_round2/`](design_handoff_collections_round2/README.md).

## Stack

React 19 · TypeScript · Vite · Motion · Tailwind CSS 4 · Redux Toolkit · React Router · Biome · Bun · Vercel

## License

[MIT](LICENSE)
