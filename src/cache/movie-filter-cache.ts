import type { Movie } from "../entities/movie.entity.js";
import type { MovieId } from "../entities/movie-id.type.js";
import { i18n } from "../i18n.js";
import type { MovieFilterCache } from "./movie-filter-cache.interface.js";
import type { MovieFilterCriteria } from "./movie-filter-criteria.interface.js";

const normalizeText = (text: string | number): string =>
  text
    .toString()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const delay = (ms: number): Promise<void> =>
  new Promise<void>((resolve: () => void): void => {
    window.setTimeout(resolve, ms);
  });

const buildCacheKey = (criteria: MovieFilterCriteria): string =>
  JSON.stringify({
    category: criteria.category,
    searchTerm: normalizeText(criteria.searchTerm.trim()),
    favoriteIds: [...criteria.favoriteIds].sort(
      (a: MovieId, b: MovieId): number => a - b
    ),
    language: criteria.language
  });

const getReadableKey = (criteria: MovieFilterCriteria): string =>
  `${criteria.category}:${criteria.searchTerm.trim() || "empty"}`;

export const createMovieFilterCache = (): MovieFilterCache => {
  const cache = new Map<string, readonly Movie[]>();

  const matchesSearch = (
    movie: Movie,
    criteria: MovieFilterCriteria
  ): boolean => {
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
    ].some((value: string | number): boolean =>
      normalizeText(value).includes(term)
    );
  };

  const matchesFilter = (
    movie: Movie,
    criteria: MovieFilterCriteria
  ): boolean => {
    if (criteria.category === "all") {
      return true;
    }
    if (criteria.category === "favorites") {
      return criteria.favoriteIds.includes(movie.id);
    }
    return movie.categoryKey === criteria.category;
  };

  return {
    async filterMovies(
      moviesToFilter: readonly Movie[],
      criteria: MovieFilterCriteria
    ): Promise<Movie[]> {
      const cacheKey = buildCacheKey(criteria);
      const readableKey = getReadableKey(criteria);
      const startedAt = performance.now();
      const cachedMovies = cache.get(cacheKey);

      if (cachedMovies !== undefined) {
        console.info(`[Cinema Prisma Cache] HIT: ${readableKey}`);
        console.info(
          `[Cinema Prisma Cache] Resultado recuperado en ${(performance.now() - startedAt).toFixed(1)} ms`
        );
        return [...cachedMovies];
      }

      console.info(`[Cinema Prisma Cache] MISS: ${readableKey}`);
      await delay(520 + Math.floor(Math.random() * 280));

      const filteredMovies = moviesToFilter.filter(
        (movie: Movie): boolean =>
          matchesFilter(movie, criteria) && matchesSearch(movie, criteria)
      );
      cache.set(cacheKey, filteredMovies);

      console.info("[Cinema Prisma Cache] Guardando resultado.");
      console.info(
        `[Cinema Prisma Cache] Resultado calculado en ${(performance.now() - startedAt).toFixed(1)} ms`
      );
      return [...filteredMovies];
    },

    clearCache(reason = "manual"): void {
      cache.clear();
      console.info(`[Cinema Prisma Cache] Cache limpiada (${reason}).`);
    },

    getCacheInfo(): { entries: number } {
      return { entries: cache.size };
    }
  };
};
