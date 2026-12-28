import { configureStore } from "@reduxjs/toolkit";
import { type FavouritesState, favouritesReducer } from "./favourites";

// Predates the rename to Zukan. Changing it would drop saved favourites.
const STORAGE_KEY = "collections:favourites";

const loadFavourites = (): FavouritesState | undefined => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

export const store = configureStore({
  reducer: { favourites: favouritesReducer },
  preloadedState: { favourites: loadFavourites() ?? {} },
});

let saved = store.getState().favourites;
store.subscribe(() => {
  const { favourites } = store.getState();
  if (favourites === saved) return;
  saved = favourites;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
  } catch {
    // Storage full or blocked: favourites still work for this session.
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
