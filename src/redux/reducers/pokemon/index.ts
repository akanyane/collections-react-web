import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { PokemonCharacter } from "../../../types";

const pokemonSlice = createSlice({
  name: "pokemon",
  initialState: [] as PokemonCharacter[],
  reducers: {
    addCharacter: (state, action: PayloadAction<PokemonCharacter>) => {
      if (!state.some((c) => c.name === action.payload.name)) {
        state.push(action.payload);
      }
    },
    removeCharacter: (state, action: PayloadAction<PokemonCharacter>) =>
      state.filter((c) => c.name !== action.payload.name),
  },
});

export const { addCharacter, removeCharacter } = pokemonSlice.actions;
export const PokemonReducer = pokemonSlice.reducer;
