import type { MovieDto } from "../dtos/movie.dto.js";
import type { LocalizedText } from "../entities/localized-text.entity.js";
import type { Movie } from "../entities/movie.entity.js";
import type { MovieCategory } from "../entities/movie-category.type.js";

const DEFAULT_CATEGORY: MovieCategory = "drama";
const MOVIE_CATEGORIES: readonly MovieCategory[] = [
  "action",
  "sciFi",
  "drama",
  "animation",
  "thriller"
];

const cleanText = (value: string, fallback: string): string => {
  const cleaned = value.trim();
  return cleaned.length > 0 ? cleaned : fallback;
};

const cleanLocalizedText = (
  value: MovieDto["tagline"],
  fallback: string
): LocalizedText => ({
  es: cleanText(value.es, fallback),
  en: cleanText(value.en, fallback)
});

const isMovieCategory = (value: string): value is MovieCategory =>
  MOVIE_CATEGORIES.some((category: MovieCategory) => category === value);

export const mapMovieDtoToMovie = (dto: MovieDto): Movie => {
  const id = Number.isFinite(dto.id) ? Math.trunc(dto.id) : 0;
  const year = Number.isFinite(dto.year) ? Math.trunc(dto.year) : 0;

  return {
    id,
    title: cleanText(dto.title, "Untitled"),
    year,
    duration: cleanText(dto.duration, "0 min"),
    categoryKey: isMovieCategory(dto.categoryKey)
      ? dto.categoryKey
      : DEFAULT_CATEGORY,
    rating: cleanText(dto.rating, "NR"),
    director: cleanText(dto.director, "Unknown"),
    tagline: cleanLocalizedText(dto.tagline, ""),
    cast: cleanText(dto.cast, "Unknown"),
    image: cleanText(dto.image, ""),
    description: cleanLocalizedText(dto.description, "")
  };
};
