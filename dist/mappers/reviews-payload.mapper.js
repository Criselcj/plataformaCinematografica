import { mapReviewDtoToReview } from "./review.mapper.js";
export const mapReviewsPayloadToReviews = (payload) => {
    const mapped = {};
    Object.entries(payload).forEach(([rawMovieId, dto]) => {
        const movieId = Number(rawMovieId);
        if (Number.isSafeInteger(movieId) && movieId > 0) {
            mapped[movieId] = mapReviewDtoToReview(dto, movieId);
        }
    });
    return mapped;
};
