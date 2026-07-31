import { simulationConfig } from "../config/simulation-config.js";
import type { MovieDto } from "../dtos/movie.dto.js";
import { movies } from "../movies-data.js";

const randomDelay = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const cloneMovieDto = (movie: MovieDto): MovieDto => ({
  ...movie,
  tagline: { ...movie.tagline },
  description: { ...movie.description }
});

export const fetchMovies = (): Promise<MovieDto[]> =>
  new Promise<MovieDto[]>(
    (
      resolve: (value: MovieDto[]) => void,
      reject: (reason?: unknown) => void
    ): void => {
      window.setTimeout((): void => {
        if (simulationConfig.forceCatalogError) {
          reject(new Error("Catalog service forced error"));
          return;
        }

        resolve(movies.map(cloneMovieDto));
      }, randomDelay(500, 1000));
    }
  );
