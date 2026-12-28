import { AnimatePresence } from "motion/react";
import { matchPath, Navigate, useLocation } from "react-router";
import { CollectionLayer } from "./collection/CollectionLayer";
import { Hub } from "./hub/Hub";
import { UniverseLayer } from "./universe/UniverseLayer";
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

  const legacy = LEGACY_ROUTES[location.pathname];
  if (legacy) return <Navigate to={legacy} replace />;

  const match = matchPath("/u/:universeId/*", location.pathname);
  const universe = getUniverse(match?.params.universeId);
  if (match && !universe) return <Navigate to="/" replace />;

  const collection = matchPath("/collection", location.pathname) !== null;

  return (
    <>
      {/* The hub stays mounted underneath so the portal can dive out of it and back. */}
      <Hub traveled={Boolean(universe) || collection} />
      <AnimatePresence initial={false}>
        {universe && (
          <UniverseLayer
            key={universe.theme.id}
            universe={universe}
            location={location}
          />
        )}
        {collection && <CollectionLayer key="collection" location={location} />}
      </AnimatePresence>
    </>
  );
}

export default App;
