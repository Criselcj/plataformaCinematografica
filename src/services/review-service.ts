import { simulationConfig } from "../config/simulation-config.js";
import type { ReviewsPayloadDto } from "../dtos/reviews-payload.dto.js";

const randomDelay = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const shouldFail = (): boolean =>
  simulationConfig.forceReviewsError ||
  (simulationConfig.randomFailuresEnabled &&
    Math.random() < simulationConfig.reviewFailureProbability);

export const fetchReviews = (): Promise<ReviewsPayloadDto> =>
  new Promise<ReviewsPayloadDto>(
    (
      resolve: (value: ReviewsPayloadDto) => void,
      reject: (reason?: unknown) => void
    ): void => {
      window.setTimeout((): void => {
        if (shouldFail()) {
          reject(new Error("Reviews service simulated error"));
          return;
        }

        resolve({
          1: {
            count: 182,
            average: 4.8,
            highlight: {
              es: "Visualmente monumental y llena de tension.",
              en: "Visually monumental and full of tension."
            }
          },
          2: {
            count: 245,
            average: 4.9,
            highlight: {
              es: "Una explosion creativa de animacion.",
              en: "A creative explosion of animation."
            }
          },
          3: {
            count: 301,
            average: 4.7,
            highlight: {
              es: "Intensa, elegante y profundamente humana.",
              en: "Intense, elegant and deeply human."
            }
          },
          4: {
            count: 164,
            average: 4.6,
            highlight: {
              es: "Accion clasica con energia moderna.",
              en: "Classic action with modern energy."
            }
          },
          5: {
            count: 139,
            average: 4.4,
            highlight: {
              es: "Oscura, detectivesca y atmosferica.",
              en: "Dark, detective-driven and atmospheric."
            }
          },
          6: {
            count: 210,
            average: 4.5,
            highlight: {
              es: "Divertida y sensible para todas las edades.",
              en: "Funny and heartfelt for all ages."
            }
          }
        });
      }, randomDelay(400, 1200));
    }
  );
