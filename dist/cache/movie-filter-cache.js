import { i18n } from "../i18n.js";
const normalizeText = (text) => text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
const delay = (ms) => new Promise((resolve) => {
    window.setTimeout(resolve, ms);
});
const buildCacheKey = (criteria) => JSON.stringify({
    category: criteria.category,
    searchTerm: normalizeText(criteria.searchTerm.trim()),
    favoriteIds: [...criteria.favoriteIds].sort((a, b) => a - b),
    language: criteria.language
});
const getReadableKey = (criteria) => `${criteria.category}:${criteria.searchTerm.trim() || "empty"}`;
export const createMovieFilterCache = () => {
    const cache = new Map();
    const matchesSearch = (movie, criteria) => {
        const term = normalizeText(criteria.searchTerm.trim());
        if (!term) {
            return true;
        }
        return [
            movie.title,
            movie.director,
            movie.cast,
            movie.year,
            movie.tagline.es,
            movie.tagline.en,
            movie.description.es,
            movie.description.en,
            i18n.category("es", movie.categoryKey),
            i18n.category("en", movie.categoryKey)
        ].some((value) => normalizeText(value).includes(term));
    };
    const matchesFilter = (movie, criteria) => {
        if (criteria.category === "all") {
            return true;
        }
        if (criteria.category === "favorites") {
            return criteria.favoriteIds.includes(movie.id);
        }
        return movie.categoryKey === criteria.category;
    };
    return {
        async filterMovies(moviesToFilter, criteria) {
            const cacheKey = buildCacheKey(criteria);
            const readableKey = getReadableKey(criteria);
            const startedAt = performance.now();
            const cachedMovies = cache.get(cacheKey);
            if (cachedMovies !== undefined) {
                console.info(`[Cinema Prisma Cache] HIT: ${readableKey}`);
                console.info(`[Cinema Prisma Cache] Resultado recuperado en ${(performance.now() - startedAt).toFixed(1)} ms`);
                return [...cachedMovies];
            }
            console.info(`[Cinema Prisma Cache] MISS: ${readableKey}`);
            await delay(520 + Math.floor(Math.random() * 280));
            const filteredMovies = moviesToFilter.filter((movie) => matchesFilter(movie, criteria) && matchesSearch(movie, criteria));
            cache.set(cacheKey, filteredMovies);
            console.info("[Cinema Prisma Cache] Guardando resultado.");
            console.info(`[Cinema Prisma Cache] Resultado calculado en ${(performance.now() - startedAt).toFixed(1)} ms`);
            return [...filteredMovies];
        },
        clearCache(reason = "manual") {
            cache.clear();
            console.info(`[Cinema Prisma Cache] Cache limpiada (${reason}).`);
        },
        getCacheInfo() {
            return { entries: cache.size };
        }
    };
};
