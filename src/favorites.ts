import type { MovieId } from "./entities/movie-id.type.js";

const STORAGE_KEY = "cinema-prisma-favorites";

const isMovieId = (value: unknown): value is MovieId =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value > 0;

const isFavoriteList = (value: unknown): value is MovieId[] =>
  Array.isArray(value) && value.every(isMovieId);

const read = (): MovieId[] => {
  const rawValue = localStorage.getItem(STORAGE_KEY);
  if (rawValue === null) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(rawValue);
    return isFavoriteList(parsed) ? [...new Set(parsed)] : [];
  } catch (error: unknown) {
    console.warn(
      "[Cinema Prisma] Favoritos almacenados invalidos; se usara una lista vacia.",
      error
    );
    return [];
  }
};

const write = (favoriteIds: readonly MovieId[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds));
};

const getAll = (): MovieId[] => read();

const has = (movieId: MovieId): boolean => read().includes(movieId);

const toggle = (movieId: MovieId): MovieId[] => {
  const favorites = read();
  const nextFavorites = favorites.includes(movieId)
    ? favorites.filter((id: MovieId): boolean => id !== movieId)
    : [...favorites, movieId];

  write(nextFavorites);
  return nextFavorites;
};

export const favoritesStore = {
  getAll,
  has,
  toggle
};
