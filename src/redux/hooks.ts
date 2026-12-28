import { useDispatch, useSelector, useStore } from "react-redux";
import type { Character } from "../universes/types";
import type { AppDispatch, RootState, store } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<typeof store>();

const NONE: Character[] = [];

export const useFavourites = (universeId: string) =>
  useAppSelector((state) => state.favourites[universeId] ?? NONE);
