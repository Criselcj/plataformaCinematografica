import { simulationConfig } from "../config/simulation-config.js";
import { movies } from "../movies-data.js";
const randomDelay = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const cloneMovieDto = (movie) => ({
    ...movie,
    tagline: { ...movie.tagline },
    description: { ...movie.description }
});
export const fetchMovies = () => new Promise((resolve, reject) => {
    window.setTimeout(() => {
        if (simulationConfig.forceCatalogError) {
            reject(new Error("Catalog service forced error"));
            return;
        }
        resolve(movies.map(cloneMovieDto));
    }, randomDelay(500, 1000));
});
