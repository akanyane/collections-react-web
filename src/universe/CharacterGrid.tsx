import { useEffect, useState } from "react";
import { toggleFavourite } from "../redux/favourites";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import type { Character, Universe } from "../universes/types";
import { CharacterCard } from "./CharacterCard";

export const ROW_HEIGHT = 340;

interface CharacterGroup {
  universe: Universe;
  characters: Character[];
}

interface CharacterGridProps {
  /** Characters by world. Every world runs its own entry sequence. */
  groups: CharacterGroup[];
  /** performance.now() timestamp to start the entry at (after the portal opens). */
  enterAt: number;
  reduce: boolean;
  compact: boolean;
}

export const CharacterGrid = ({
  groups,
  enterAt,
  reduce,
  compact,
}: CharacterGridProps) => {
  const dispatch = useAppDispatch();
  const favourites = useAppSelector((state) => state.favourites);
  const [entered, setEntered] = useState(false);

  // Render one frame in the hidden pose, then flip so the CSS transitions run.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the entry runs once per mount; the grid is re-keyed per page
  useEffect(() => {
    const wait = Math.max(30, enterAt - performance.now());
    const timer = setTimeout(() => setEntered(true), wait);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: compact
          ? "repeat(2, minmax(0, 1fr))"
          : "repeat(auto-fill, minmax(190px, 1fr))",
        gridAutoRows: compact ? 228 : ROW_HEIGHT,
        gap: compact ? 14 : 24,
      }}
    >
      {groups.flatMap(({ universe, characters }) =>
        characters.map((character, index) => (
          <CharacterCard
            key={`${universe.theme.id}:${character.id}`}
            universe={universe}
            character={character}
            index={index}
            count={characters.length}
            entered={entered}
            reduce={reduce}
            compact={compact}
            favourite={(favourites[universe.theme.id] ?? []).some(
              (f) => f.id === character.id,
            )}
            onToggleFavourite={() =>
              dispatch(
                toggleFavourite({ universeId: universe.theme.id, character }),
              )
            }
          />
        )),
      )}
    </div>
  );
};
