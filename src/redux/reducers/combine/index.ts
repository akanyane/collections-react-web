import { configureStore } from "@reduxjs/toolkit";
import { PokemonReducer } from "../pokemon";
import { RickAndMortyReducer } from "../rickAndMorty";

export const Store = configureStore({
  reducer: {
    RickAndMortyReducer,
    PokemonReducer,
  },
});

export type RootState = ReturnType<typeof Store.getState>;
export type AppDispatch = typeof Store.dispatch;
