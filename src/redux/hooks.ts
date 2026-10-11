import { useDispatch, useSelector } from "react-redux";
import type { Character } from "../universes/types";
import type { AppDispatch, RootState } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

const NONE: Character[] = [];

export const useFavourites = (universeId: string) =>
  useAppSelector((state) => state.favourites[universeId] ?? NONE);
