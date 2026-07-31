import type { LocalizedText } from "./localized-text.entity.js";
import type { MovieId } from "./movie-id.type.js";

export interface Review {
  movieId: MovieId;
  count: number;
  average: number;
  highlight: LocalizedText;
}
