import { type CSSProperties, useEffect, useState } from "react";
import { toggleFavourite } from "../redux/favourites";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import type { Section } from "../universes/sections";
import type { Character } from "../universes/types";
import { CharacterCard } from "./CharacterCard";

const ROW_HEIGHT = 340;

/** Wide cards get wide columns, or span two when mixed with regular ones. */
export const gridStyle = (compact: boolean, wide: boolean): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: compact
    ? `repeat(${wide ? 1 : 2}, minmax(0, 1fr))`
    : `repeat(auto-fill, minmax(${wide ? 380 : 190}px, 1fr))`,
  gridAutoRows: compact ? 228 : ROW_HEIGHT,
  // Fills the gaps that spanning cards leave behind.
  gridAutoFlow: "dense",
  gap: compact ? 14 : 24,
});

interface CharacterGroup {
  section: Section;
  characters: Character[];
}

interface CharacterGridProps {
  /** Entries by section. Every section runs its own entry sequence. */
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

  const allWide = groups.every((g) => g.section.wide);

  return (
    <div style={gridStyle(compact, allWide)}>
      {groups.flatMap(({ section, characters }) =>
        characters.map((character, index) => (
          <CharacterCard
            key={`${section.key}:${character.id}`}
            universe={section.view}
            span={section.wide && !allWide}
            character={character}
            index={index}
            count={characters.length}
            entered={entered}
            reduce={reduce}
            compact={compact}
            favourite={(favourites[section.key] ?? []).some(
              (f) => f.id === character.id,
            )}
            onToggleFavourite={() =>
              dispatch(toggleFavourite({ sectionKey: section.key, character }))
            }
          />
        )),
      )}
    </div>
  );
};
