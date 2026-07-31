import type { LocalizedTextDto } from "./localized-text.dto.js";

export interface MovieDto {
  id: number;
  title: string;
  year: number;
  duration: string;
  categoryKey: string;
  rating: string;
  director: string;
  tagline: LocalizedTextDto;
  cast: string;
  image: string;
  description: LocalizedTextDto;
}
