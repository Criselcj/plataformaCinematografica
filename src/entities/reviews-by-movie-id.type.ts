import type { MovieId } from "./movie-id.type.js";
import type { Review } from "./review.entity.js";

export type ReviewsByMovieId = Readonly<
  Record<MovieId, Review | undefined>
>;
