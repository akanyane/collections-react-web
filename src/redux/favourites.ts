import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Character } from "../universes/types";

/** Favourites by section key: "starwars", "starwars/locations"… */
export type FavouritesState = Record<string, Character[]>;

const favouritesSlice = createSlice({
  name: "favourites",
  initialState: {} as FavouritesState,
  reducers: {
    toggleFavourite: (
      state,
      action: PayloadAction<{ sectionKey: string; character: Character }>,
    ) => {
      const { sectionKey, character } = action.payload;
      state[sectionKey] ??= [];
      const list = state[sectionKey];
      const index = list.findIndex((c) => c.id === character.id);
      if (index === -1) list.push(character);
      else list.splice(index, 1);
    },
    /** Adds the characters that aren't in the collection yet; removes none. */
    importFavourites: (state, action: PayloadAction<FavouritesState>) => {
      for (const [sectionKey, characters] of Object.entries(action.payload)) {
        state[sectionKey] ??= [];
        const list = state[sectionKey];
        for (const character of characters) {
          if (!list.some((c) => c.id === character.id)) list.push(character);
        }
      }
    },
  },
});

export const { importFavourites, toggleFavourite } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;
