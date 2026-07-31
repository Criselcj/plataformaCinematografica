import type { PromotionDto } from "../dtos/promotion.dto.js";
import type { Promotion } from "../entities/promotion.entity.js";
import { mapPromotionDtoToPromotion } from "./promotion.mapper.js";

export const mapPromotionDtosToPromotions = (
  dtos: readonly PromotionDto[]
): Promotion[] => dtos.map(mapPromotionDtoToPromotion);
