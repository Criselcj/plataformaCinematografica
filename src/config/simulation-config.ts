import type { SimulationConfig } from "./simulation-config.interface.js";

export const simulationConfig: SimulationConfig = {
  randomFailuresEnabled: false,
  reviewFailureProbability: 0.35,
  promotionFailureProbability: 0.35,
  forceCatalogError: false,
  forceReviewsError: false,
  forcePromotionsError: true
};
