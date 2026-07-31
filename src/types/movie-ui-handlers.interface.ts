import type { MovieId } from "../entities/movie-id.type.js";

export interface MovieUiHandlers {
  onOpenMovie(movieId: MovieId): void;
  onFavoriteToggle(movieId: MovieId): void;
  onRetryCatalog(): Promise<void>;
}
