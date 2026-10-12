import { useEffect, useState } from "react";
import { toggleFavourite } from "../redux/favourites";
import { useAppDispatch, useFavourites } from "../redux/hooks";
import type { Character, Universe } from "../universes/types";
import { CharacterCard } from "./CharacterCard";

export const ROW_HEIGHT = 340;

interface CharacterGridProps {
  universe: Universe;
  characters: Character[];
  /** performance.now() timestamp to start the entry at (after the portal opens). */
  enterAt: number;
  reduce: boolean;
  compact: boolean;
}

export const CharacterGrid = ({
  universe,
  characters,
  enterAt,
  reduce,
  compact,
}: CharacterGridProps) => {
  const dispatch = useAppDispatch();
  const favourites = useFavourites(universe.theme.id);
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
      {characters.map((character, index) => (
        <CharacterCard
          key={character.id}
          universe={universe}
          character={character}
          index={index}
          count={characters.length}
          entered={entered}
          reduce={reduce}
          compact={compact}
          favourite={favourites.some((f) => f.id === character.id)}
          onToggleFavourite={() =>
            dispatch(
              toggleFavourite({ universeId: universe.theme.id, character }),
            )
          }
        />
      ))}
    </div>
  );
};
