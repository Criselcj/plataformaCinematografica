const cleanText = (value, fallback) => {
    const cleaned = value.trim();
    return cleaned.length > 0 ? cleaned : fallback;
};
export const mapPromotionDtoToPromotion = (dto) => ({
    id: cleanText(dto.id, "promotion"),
    title: {
        es: cleanText(dto.title.es, "Promoción"),
        en: cleanText(dto.title.en, "Promotion")
    },
    message: {
        es: cleanText(dto.message.es, ""),
        en: cleanText(dto.message.en, "")
    }
});
