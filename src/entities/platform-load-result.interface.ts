import type { Movie } from "./movie.entity.js";
import type { PlatformErrors } from "./platform-errors.type.js";
import type { Promotion } from "./promotion.entity.js";
import type { ReviewsByMovieId } from "./reviews-by-movie-id.type.js";
import type { ServiceStatuses } from "./service-statuses.type.js";

export interface PlatformLoadResult {
  catalogAvailable: boolean;
  movies: Movie[];
  reviews: ReviewsByMovieId;
  promotions: Promotion[];
  status: ServiceStatuses;
  errors: PlatformErrors;
}
