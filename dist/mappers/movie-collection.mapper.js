import { mapMovieDtoToMovie } from "./movie.mapper.js";
export const mapMovieDtosToMovies = (dtos) => dtos.map(mapMovieDtoToMovie);
