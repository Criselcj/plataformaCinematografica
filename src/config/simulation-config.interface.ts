export interface SimulationConfig {
  randomFailuresEnabled: boolean;
  reviewFailureProbability: number;
  promotionFailureProbability: number;
  forceCatalogError: boolean;
  forceReviewsError: boolean;
  forcePromotionsError: boolean;
}
