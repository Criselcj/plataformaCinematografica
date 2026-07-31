import type { ControlledServiceError } from "../entities/controlled-service-error.interface.js";
import type { PlatformErrors } from "../entities/platform-errors.type.js";
import type { PlatformLoadResult } from "../entities/platform-load-result.interface.js";
import type { ServiceName } from "../entities/service-name.type.js";
import type { ServiceStatuses } from "../entities/service-statuses.type.js";
import { mapMovieDtosToMovies } from "../mappers/movie-collection.mapper.js";
import { mapPromotionDtosToPromotions } from "../mappers/promotion-collection.mapper.js";
import { mapReviewsPayloadToReviews } from "../mappers/reviews-payload.mapper.js";
import { fetchMovies } from "./movie-service.js";
import { fetchPromotions } from "./promotion-service.js";
import { fetchReviews } from "./review-service.js";

const getErrorMessage = (reason: unknown): string =>
  reason instanceof Error ? reason.message : String(reason);

const toControlledError = (
  service: ServiceName,
  reason: unknown
): ControlledServiceError => ({
  service,
  message: getErrorMessage(reason)
});

export const loadCinemaPlatform = async (): Promise<PlatformLoadResult> => {
  console.info(
    "[Cinema Prisma Loader] Iniciando carga concurrente de servicios..."
  );

  const [catalogResult, reviewsResult, promotionsResult] =
    await Promise.allSettled([
      fetchMovies(),
      fetchReviews(),
      fetchPromotions()
    ] as const);

  const status: ServiceStatuses = {
    catalog: catalogResult.status,
    reviews: reviewsResult.status,
    promotions: promotionsResult.status
  };

  const settledServices = [
    ["catalog", catalogResult],
    ["reviews", reviewsResult],
    ["promotions", promotionsResult]
  ] as const;

  settledServices.forEach(
    ([serviceName, result]): void => {
      if (result.status === "fulfilled") {
        console.info(
          `[Cinema Prisma Loader] ${serviceName} cargado correctamente.`
        );
        return;
      }

      console.warn(
        `[Cinema Prisma Loader] Fallo el servicio ${serviceName}: ${getErrorMessage(result.reason)}`
      );
    }
  );

  const errors: PlatformErrors = {
    catalog:
      catalogResult.status === "rejected"
        ? toControlledError("catalog", catalogResult.reason)
        : null,
    reviews:
      reviewsResult.status === "rejected"
        ? toControlledError("reviews", reviewsResult.reason)
        : null,
    promotions:
      promotionsResult.status === "rejected"
        ? toControlledError("promotions", promotionsResult.reason)
        : null
  };

  if (catalogResult.status === "rejected") {
    console.error(
      "[Cinema Prisma Loader] El catalogo fallo. Se mostrara un estado recuperable."
    );
    return {
      catalogAvailable: false,
      movies: [],
      reviews: {},
      promotions: [],
      status,
      errors
    };
  }

  const reviews =
    reviewsResult.status === "fulfilled"
      ? mapReviewsPayloadToReviews(reviewsResult.value)
      : {};
  const promotions =
    promotionsResult.status === "fulfilled"
      ? mapPromotionDtosToPromotions(promotionsResult.value)
      : [];

  if (reviewsResult.status === "rejected") {
    console.warn(
      "[Cinema Prisma] No se pudieron cargar las resenas. Se utilizara informacion basica."
    );
  }

  if (promotionsResult.status === "rejected") {
    console.warn(
      "[Cinema Prisma] No se pudieron cargar las promociones. El catalogo continuara disponible."
    );
  }

  if (
    reviewsResult.status === "rejected" ||
    promotionsResult.status === "rejected"
  ) {
    console.info(
      "[Cinema Prisma Loader] Catalogo renderizado pese al fallo secundario."
    );
  }

  return {
    catalogAvailable: true,
    movies: mapMovieDtosToMovies(catalogResult.value),
    reviews,
    promotions,
    status,
    errors
  };
};
