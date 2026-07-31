const STORAGE_KEY = "cinema-prisma-favorites";
const isMovieId = (value) => typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value > 0;
const isFavoriteList = (value) => Array.isArray(value) && value.every(isMovieId);
const read = () => {
    const rawValue = localStorage.getItem(STORAGE_KEY);
    if (rawValue === null) {
        return [];
    }
    try {
        const parsed = JSON.parse(rawValue);
        return isFavoriteList(parsed) ? [...new Set(parsed)] : [];
    }
    catch (error) {
        console.warn("[Cinema Prisma] Favoritos almacenados invalidos; se usara una lista vacia.", error);
        return [];
    }
};
const write = (favoriteIds) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds));
};
const getAll = () => read();
const has = (movieId) => read().includes(movieId);
const toggle = (movieId) => {
    const favorites = read();
    const nextFavorites = favorites.includes(movieId)
        ? favorites.filter((id) => id !== movieId)
        : [...favorites, movieId];
    write(nextFavorites);
    return nextFavorites;
};
export const favoritesStore = {
    getAll,
    has,
    toggle
};
