import type { Movie } from "../entities/movie.entity.js";
import type { MovieFilterCriteria } from "./movie-filter-criteria.interface.js";

export interface MovieFilterCache {
  filterMovies(
    movies: readonly Movie[],
    criteria: MovieFilterCriteria
  ): Promise<Movie[]>;
  clearCache(reason?: string): void;
  getCacheInfo(): { entries: number };
}
