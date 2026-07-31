import type { MovieDto } from "../dtos/movie.dto.js";
import type { Movie } from "../entities/movie.entity.js";
import { mapMovieDtoToMovie } from "./movie.mapper.js";

export const mapMovieDtosToMovies = (
  dtos: readonly MovieDto[]
): Movie[] => dtos.map(mapMovieDtoToMovie);
