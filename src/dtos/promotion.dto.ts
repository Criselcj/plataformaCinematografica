import type { LocalizedTextDto } from "./localized-text.dto.js";

export interface PromotionDto {
  id: string;
  title: LocalizedTextDto;
  message: LocalizedTextDto;
}
