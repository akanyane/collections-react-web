import { AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { matchPath, Navigate, useLocation } from "react-router";
import { CollectionLayer } from "./collection/CollectionLayer";
import { Hub } from "./hub/Hub";
import { UniverseLayer } from "./universe/UniverseLayer";
import { type Galaxy, galaxyOf, getGalaxy } from "./universes/galaxies";
import { getUniverse } from "./universes/registry";

// Links from before the multiverse redesign.
const LEGACY_ROUTES: Record<string, string> = {
  "/pokemon-characters": "/u/pokemon",
  "/favorite-pokemon-characters": "/u/pokemon/collection",
  "/rick-and-morty-characters": "/u/rickmorty",
  "/favorite-rick-and-morty-characters": "/u/rickmorty/collection",
};

function App() {
  const location = useLocation();
  const { pathname } = location;

  const universeMatch = matchPath("/u/:universeId/*", pathname);
  const universe = getUniverse(universeMatch?.params.universeId);
  const galaxyMatch = matchPath("/g/:galaxyId", pathname);
  const routeGalaxy = getGalaxy(galaxyMatch?.params.galaxyId);
  const collection = matchPath("/collection", pathname) !== null;
  const traveled = Boolean(universe) || collection;

  // Where the hub's camera is. It stays put while something is open on top,
  // so you come back to where you left; a world opened directly from its URL
  // comes back to its galaxy.
  const [galaxy, setGalaxy] = useState<Galaxy | null>(
    () => (universe ? galaxyOf(universe) : routeGalaxy) ?? null,
  );
  if (!traveled && galaxy !== (routeGalaxy ?? null)) {
    setGalaxy(routeGalaxy ?? null);
  }
  const hubPath = galaxy ? `/g/${galaxy.id}` : "/";

  const place = universe
    ? universe.theme.name
    : collection
      ? "Collection"
      : routeGalaxy?.name;
  useEffect(() => {
    document.title = place ? `${place} · Zukan` : "Zukan";
  }, [place]);

  const legacy = LEGACY_ROUTES[pathname];
  if (legacy) return <Navigate to={legacy} replace />;
  if ((universeMatch && !universe) || (galaxyMatch && !routeGalaxy)) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      {/* The hub stays mounted underneath so the portal can dive out of it and back. */}
      <Hub galaxy={galaxy} traveled={traveled} />
      <AnimatePresence initial={false}>
        {universe && (
          <UniverseLayer
            key={universe.theme.id}
            universe={universe}
            location={location}
            hubPath={hubPath}
          />
        )}
        {collection && (
          <CollectionLayer
            key="collection"
            location={location}
            hubPath={hubPath}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export default App;
