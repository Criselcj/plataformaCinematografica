import type { Language } from "../entities/language.type.js";
import type { Movie } from "../entities/movie.entity.js";
import type { MovieFilter } from "../entities/movie-filter.type.js";
import type { Promotion } from "../entities/promotion.entity.js";
import type { ReviewsByMovieId } from "../entities/reviews-by-movie-id.type.js";
import type { ServiceStatuses } from "../entities/service-statuses.type.js";

export interface AppState {
  activeFilter: MovieFilter;
  searchTerm: string;
  language: Language;
  movies: Movie[];
  reviews: ReviewsByMovieId;
  promotions: Promotion[];
  serviceStatus: ServiceStatuses;
  catalogAvailable: boolean;
  reviewsAvailable: boolean;
  promotionsAvailable: boolean;
}
