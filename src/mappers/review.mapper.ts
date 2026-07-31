import type { ReviewDto } from "../dtos/review.dto.js";
import type { MovieId } from "../entities/movie-id.type.js";
import type { Review } from "../entities/review.entity.js";

const cleanText = (value: string): string => value.trim();

export const mapReviewDtoToReview = (
  dto: ReviewDto,
  movieId: MovieId
): Review => ({
  movieId,
  count: Number.isFinite(dto.count) ? Math.max(0, Math.trunc(dto.count)) : 0,
  average: Number.isFinite(dto.average)
    ? Math.min(5, Math.max(0, dto.average))
    : 0,
  highlight: {
    es: cleanText(dto.highlight.es),
    en: cleanText(dto.highlight.en)
  }
});
