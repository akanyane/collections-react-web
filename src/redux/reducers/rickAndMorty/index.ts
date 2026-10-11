import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RickAndMortyCharacter } from "../../../types";

const rickAndMortySlice = createSlice({
  name: "rickAndMorty",
  initialState: [] as RickAndMortyCharacter[],
  reducers: {
    addRickAndMortyCharacter: (
      state,
      action: PayloadAction<RickAndMortyCharacter>,
    ) => {
      if (!state.some((c) => c.id === action.payload.id)) {
        state.push(action.payload);
      }
    },
    removeRickAndMortyCharacter: (
      state,
      action: PayloadAction<RickAndMortyCharacter>,
    ) => state.filter((c) => c.id !== action.payload.id),
  },
});

export const { addRickAndMortyCharacter, removeRickAndMortyCharacter } =
  rickAndMortySlice.actions;
export const RickAndMortyReducer = rickAndMortySlice.reducer;
