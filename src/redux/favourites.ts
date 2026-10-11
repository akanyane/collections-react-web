import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Character } from "../universes/types";

/** Favourite characters, keyed by universe id. */
export type FavouritesState = Record<string, Character[]>;

const favouritesSlice = createSlice({
  name: "favourites",
  initialState: {} as FavouritesState,
  reducers: {
    toggleFavourite: (
      state,
      action: PayloadAction<{ universeId: string; character: Character }>,
    ) => {
      const { universeId, character } = action.payload;
      state[universeId] ??= [];
      const list = state[universeId];
      const index = list.findIndex((c) => c.id === character.id);
      if (index === -1) list.push(character);
      else list.splice(index, 1);
    },
  },
});

export const { toggleFavourite } = favouritesSlice.actions;
export const favouritesReducer = favouritesSlice.reducer;
