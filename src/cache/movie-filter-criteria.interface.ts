import type { Language } from "../entities/language.type.js";
import type { MovieFilter } from "../entities/movie-filter.type.js";
import type { MovieId } from "../entities/movie-id.type.js";

export interface MovieFilterCriteria {
  category: MovieFilter;
  searchTerm: string;
  favoriteIds: readonly MovieId[];
  language: Language;
}
