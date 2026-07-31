import type { LocalizedTextDto } from "./localized-text.dto.js";

export interface ReviewDto {
  count: number;
  average: number;
  highlight: LocalizedTextDto;
}
