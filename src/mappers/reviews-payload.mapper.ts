import type { ReviewDto } from "../dtos/review.dto.js";
import type { ReviewsPayloadDto } from "../dtos/reviews-payload.dto.js";
import type { MovieId } from "../entities/movie-id.type.js";
import type { Review } from "../entities/review.entity.js";
import type { ReviewsByMovieId } from "../entities/reviews-by-movie-id.type.js";
import { mapReviewDtoToReview } from "./review.mapper.js";

export const mapReviewsPayloadToReviews = (
  payload: ReviewsPayloadDto
): ReviewsByMovieId => {
  const mapped: Record<MovieId, Review> = {};

  Object.entries(payload).forEach(
    ([rawMovieId, dto]: [string, ReviewDto]): void => {
      const movieId = Number(rawMovieId);
      if (Number.isSafeInteger(movieId) && movieId > 0) {
        mapped[movieId] = mapReviewDtoToReview(dto, movieId);
      }
    }
  );

  return mapped;
};
