import type { LocalizedText } from "./localized-text.entity.js";

export interface Promotion {
  id: string;
  title: LocalizedText;
  message: LocalizedText;
}
