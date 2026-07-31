import type { PromotionDto } from "../dtos/promotion.dto.js";
import type { Promotion } from "../entities/promotion.entity.js";

const cleanText = (value: string, fallback: string): string => {
  const cleaned = value.trim();
  return cleaned.length > 0 ? cleaned : fallback;
};

export const mapPromotionDtoToPromotion = (
  dto: PromotionDto
): Promotion => ({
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
