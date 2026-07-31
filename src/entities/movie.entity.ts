import type { LocalizedText } from "./localized-text.entity.js";
import type { MovieCategory } from "./movie-category.type.js";
import type { MovieId } from "./movie-id.type.js";

export interface Movie {
  id: MovieId;
  title: string;
  year: number;
  duration: string;
  categoryKey: MovieCategory;
  rating: string;
  director: string;
  tagline: LocalizedText;
  cast: string;
  image: string;
  description: LocalizedText;
}
