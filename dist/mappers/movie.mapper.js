const DEFAULT_CATEGORY = "drama";
const MOVIE_CATEGORIES = [
    "action",
    "sciFi",
    "drama",
    "animation",
    "thriller"
];
const cleanText = (value, fallback) => {
    const cleaned = value.trim();
    return cleaned.length > 0 ? cleaned : fallback;
};
const cleanLocalizedText = (value, fallback) => ({
    es: cleanText(value.es, fallback),
    en: cleanText(value.en, fallback)
});
const isMovieCategory = (value) => MOVIE_CATEGORIES.some((category) => category === value);
export const mapMovieDtoToMovie = (dto) => {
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
