import type { Language } from "./entities/language.type.js";
import type { Movie } from "./entities/movie.entity.js";
import type { MovieId } from "./entities/movie-id.type.js";
import type { Promotion } from "./entities/promotion.entity.js";
import type { Review } from "./entities/review.entity.js";
import type { ServiceName } from "./entities/service-name.type.js";
import type { ServiceStatuses } from "./entities/service-statuses.type.js";
import { i18n } from "./i18n.js";
import type { MovieUiHandlers } from "./types/movie-ui-handlers.interface.js";
import type { PromotionAvailability } from "./types/promotion-availability.type.js";
import type { TranslationCopy } from "./types/translation-copy.interface.js";

const getRequiredElement = <T extends Element>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (element === null) {
    throw new Error(`Required DOM element not found: ${selector}`);
  }
  return element;
};

export const movieUi = (() => {
  const grid = getRequiredElement<HTMLElement>("#movieGrid");
  const emptyState = getRequiredElement<HTMLParagraphElement>("#emptyState");
  const modal = getRequiredElement<HTMLDivElement>("#movieModal");
  const closeModalButton =
    getRequiredElement<HTMLButtonElement>("#closeModal");
  const modalFavoriteButton =
    getRequiredElement<HTMLButtonElement>("#modalFavorite");
  const serviceStatus =
    getRequiredElement<HTMLElement>("#serviceStatus");
  const promotionBanner =
    getRequiredElement<HTMLElement>("#promotionBanner");

  let activeMovie: Movie | null = null;
  let activeReview: Review | undefined;
  let reviewsAvailable = false;
  let onFavoriteToggle: ((movieId: MovieId) => void) | null = null;
  let activeLanguage: Language = "es";

  const getFavoriteLabel = (
    isFavorite: boolean,
    language: Language
  ): string => {
    const copy = i18n.get(language);
    return isFavorite ? copy.favoriteRemove : copy.favoriteAdd;
  };

  const getFavoriteAria = (
    isFavorite: boolean,
    language: Language
  ): string => {
    const copy = i18n.get(language);
    return isFavorite ? copy.favoriteRemoveAria : copy.favoriteAddAria;
  };

  const createMovieCard = (
    movie: Movie,
    isFavorite: boolean,
    language: Language
  ): HTMLElement => {
    const copy = i18n.get(language);
    const card = document.createElement("article");
    card.className = "movie-card";
    card.innerHTML = `
      <div class="poster-wrap">
        <img src="${movie.image}" alt="${copy.posterAlt} ${movie.title}" loading="lazy">
        <button class="favorite-btn ${isFavorite ? "is-favorite" : ""}" type="button" data-favorite="${movie.id}" aria-label="${getFavoriteAria(isFavorite, language)}">
          ${isFavorite ? "&#9733;" : "&#9734;"}
        </button>
      </div>
      <div class="movie-info">
        <div class="movie-meta">
          <span>${movie.year}</span>
          <span>${movie.duration}</span>
        </div>
        <h3>${movie.title}</h3>
        <p>${i18n.category(language, movie.categoryKey)}</p>
        <button class="more-btn" type="button" data-open="${movie.id}">${copy.detailsButton}</button>
      </div>
    `;

    return card;
  };

  const renderMovies = (
    moviesToRender: readonly Movie[],
    favoriteIds: readonly MovieId[],
    language: Language
  ): void => {
    activeLanguage = language;
    grid.innerHTML = "";
    emptyState.hidden = moviesToRender.length > 0;

    const fragment = document.createDocumentFragment();
    moviesToRender.forEach((movie: Movie): void => {
      fragment.append(
        createMovieCard(movie, favoriteIds.includes(movie.id), language)
      );
    });

    grid.append(fragment);
  };

  const renderLoading = (message: string): void => {
    emptyState.hidden = true;
    grid.innerHTML = `
      <div class="loading-state">
        <span class="loading-dot"></span>
        <p>${message}</p>
      </div>
    `;
  };

  const renderFiltering = (message: string): void => {
    emptyState.hidden = true;
    grid.innerHTML = `
      <div class="loading-state compact">
        <span class="loading-dot"></span>
        <p>${message}</p>
      </div>
    `;
  };

  const renderCatalogError = (copy: TranslationCopy): void => {
    emptyState.hidden = true;
    grid.innerHTML = `
      <div class="catalog-error">
        <h3>${copy.catalogError}</h3>
        <button class="more-btn retry-btn" type="button" data-retry-catalog aria-label="${copy.retryCatalogAria}">
          ${copy.retry}
        </button>
      </div>
    `;
  };

  const renderServiceStatus = (
    statuses: ServiceStatuses,
    language: Language
  ): void => {
    const copy = i18n.get(language);
    const services: readonly ServiceName[] = [
      "catalog",
      "reviews",
      "promotions"
    ];
    serviceStatus.setAttribute("aria-label", copy.serviceStatusTitle);
    serviceStatus.innerHTML = `
      <h3>${copy.serviceStatusTitle}</h3>
      <div class="service-list">
        ${services
          .map((serviceName: ServiceName): string => {
            const status = statuses[serviceName];
            return `
              <span class="service-pill ${status}">
                <strong>${copy.serviceLabels[serviceName]}</strong>
                ${copy.serviceStates[status]}
              </span>
            `;
          })
          .join("")}
      </div>
    `;
  };

  const renderPromotion = (
    promotions: readonly Promotion[],
    promotionsAvailable: PromotionAvailability,
    language: Language
  ): void => {
    const copy = i18n.get(language);

    if (promotionsAvailable === "pending") {
      promotionBanner.hidden = true;
      promotionBanner.innerHTML = "";
      return;
    }

    if (!promotionsAvailable) {
      promotionBanner.hidden = false;
      promotionBanner.classList.add("is-fallback");
      promotionBanner.innerHTML = `<strong>${copy.serviceLabels.promotions}</strong><span>${copy.promotionsFallback}</span>`;
      return;
    }

    const promotion = promotions[0];
    if (promotion === undefined) {
      promotionBanner.hidden = true;
      promotionBanner.innerHTML = "";
      return;
    }

    promotionBanner.hidden = false;
    promotionBanner.classList.remove("is-fallback");
    promotionBanner.innerHTML = `
      <strong>${promotion.title[language]}</strong>
      <span>${promotion.message[language]}</span>
    `;
  };

  const fillReview = (
    review: Review | undefined,
    isAvailable: boolean,
    language: Language
  ): void => {
    const copy = i18n.get(language);
    const title =
      getRequiredElement<HTMLElement>("#modalReviewsTitle");
    const summary =
      getRequiredElement<HTMLElement>("#modalReviewsSummary");
    const highlight =
      getRequiredElement<HTMLElement>("#modalReviewsHighlight");

    title.textContent = copy.reviewsTitle;

    if (!isAvailable || review === undefined) {
      summary.textContent = copy.reviewsUnavailable;
      highlight.textContent = "";
      return;
    }

    summary.textContent =
      `${review.count} ${copy.reviewsAvailable} | ` +
      `${copy.reviewsAverage}: ${review.average}/5`;
    highlight.textContent =
      `${copy.reviewsHighlight}: ${review.highlight[language]}`;
  };

  const fillModal = (
    movie: Movie,
    isFavorite: boolean,
    language: Language,
    review: Review | undefined,
    isReviewsAvailable: boolean
  ): void => {
    const copy = i18n.get(language);
    const modalImage =
      getRequiredElement<HTMLImageElement>("#modalImage");

    modalImage.src = movie.image;
    modalImage.alt = `${copy.posterAlt} ${movie.title}`;
    getRequiredElement<HTMLElement>("#modalCategory").textContent =
      i18n.category(language, movie.categoryKey);
    getRequiredElement<HTMLElement>("#modalTitle").textContent = movie.title;
    getRequiredElement<HTMLElement>("#modalTagline").textContent =
      movie.tagline[language];
    getRequiredElement<HTMLElement>("#modalYear").textContent =
      movie.year.toString();
    getRequiredElement<HTMLElement>("#modalDuration").textContent =
      movie.duration;
    getRequiredElement<HTMLElement>("#modalRating").textContent =
      movie.rating;
    getRequiredElement<HTMLElement>("#modalDirector").textContent =
      movie.director;
    getRequiredElement<HTMLElement>("#modalDescription").textContent =
      movie.description[language];
    getRequiredElement<HTMLElement>("#modalCast").textContent =
      `${copy.castLabel}: ${movie.cast}`;
    fillReview(review, isReviewsAvailable, language);

    modalFavoriteButton.classList.toggle("is-favorite", isFavorite);
    modalFavoriteButton.textContent =
      getFavoriteLabel(isFavorite, language);
    modalFavoriteButton.setAttribute(
      "aria-label",
      getFavoriteAria(isFavorite, language)
    );
  };

  const openModal = (
    movie: Movie,
    isFavorite: boolean,
    language: Language,
    review: Review | undefined,
    isReviewsAvailable: boolean
  ): void => {
    activeMovie = movie;
    activeReview = review;
    reviewsAvailable = isReviewsAvailable;
    activeLanguage = language;
    fillModal(movie, isFavorite, language, review, isReviewsAvailable);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeModalButton.focus();
  };

  const closeModal = (): void => {
    modal.hidden = true;
    document.body.style.overflow = "";
    activeMovie = null;
    activeReview = undefined;
  };

  const updateModalFavorite = (isFavorite: boolean): void => {
    if (activeMovie === null) {
      return;
    }
    modalFavoriteButton.classList.toggle("is-favorite", isFavorite);
    modalFavoriteButton.textContent =
      getFavoriteLabel(isFavorite, activeLanguage);
    modalFavoriteButton.setAttribute(
      "aria-label",
      getFavoriteAria(isFavorite, activeLanguage)
    );
  };

  const refreshModal = (
    isFavorite: boolean,
    language: Language,
    review: Review | undefined = activeReview,
    isReviewsAvailable: boolean = reviewsAvailable
  ): void => {
    if (activeMovie === null) {
      return;
    }
    activeLanguage = language;
    activeReview = review;
    reviewsAvailable = isReviewsAvailable;
    fillModal(
      activeMovie,
      isFavorite,
      language,
      review,
      isReviewsAvailable
    );
  };

  const getActiveMovieId = (): MovieId | null =>
    activeMovie === null ? null : activeMovie.id;

  const bindEvents = (handlers: MovieUiHandlers): void => {
    onFavoriteToggle = handlers.onFavoriteToggle;

    grid.addEventListener("click", (event: MouseEvent): void => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const retryButton =
        event.target.closest<HTMLElement>("[data-retry-catalog]");
      const favoriteButton =
        event.target.closest<HTMLElement>("[data-favorite]");
      const openButton = event.target.closest<HTMLElement>("[data-open]");

      if (retryButton !== null) {
        void handlers.onRetryCatalog().catch((error: unknown): void => {
          console.error(
            "[Cinema Prisma] Error controlado al reintentar el catalogo:",
            error
          );
        });
      }

      if (favoriteButton !== null) {
        handlers.onFavoriteToggle(
          Number(favoriteButton.dataset.favorite)
        );
      }

      if (openButton !== null) {
        handlers.onOpenMovie(Number(openButton.dataset.open));
      }
    });

    modalFavoriteButton.addEventListener("click", (): void => {
      if (activeMovie !== null && onFavoriteToggle !== null) {
        onFavoriteToggle(activeMovie.id);
      }
    });

    closeModalButton.addEventListener("click", closeModal);

    modal.addEventListener("click", (event: MouseEvent): void => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  };

  return {
    renderMovies,
    renderLoading,
    renderFiltering,
    renderCatalogError,
    renderServiceStatus,
    renderPromotion,
    openModal,
    updateModalFavorite,
    refreshModal,
    getActiveMovieId,
    bindEvents
  };
})();
