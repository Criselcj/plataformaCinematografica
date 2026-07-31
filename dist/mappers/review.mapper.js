const cleanText = (value) => value.trim();
export const mapReviewDtoToReview = (dto, movieId) => ({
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
