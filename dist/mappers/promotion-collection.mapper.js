import { mapPromotionDtoToPromotion } from "./promotion.mapper.js";
export const mapPromotionDtosToPromotions = (dtos) => dtos.map(mapPromotionDtoToPromotion);
