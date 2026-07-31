import { i18n } from "./i18n.js";
const getRequiredElement = (selector) => {
    const element = document.querySelector(selector);
    if (element === null) {
        throw new Error(`Required DOM element not found: ${selector}`);
    }
    return element;
};
export const movieUi = (() => {
    const grid = getRequiredElement("#movieGrid");
    const emptyState = getRequiredElement("#emptyState");
    const modal = getRequiredElement("#movieModal");
    const closeModalButton = getRequiredElement("#closeModal");
    const modalFavoriteButton = getRequiredElement("#modalFavorite");
    const serviceStatus = getRequiredElement("#serviceStatus");
    const promotionBanner = getRequiredElement("#promotionBanner");
    let activeMovie = null;
    let activeReview;
    let reviewsAvailable = false;
    let onFavoriteToggle = null;
    let activeLanguage = "es";
    const getFavoriteLabel = (isFavorite, language) => {
        const copy = i18n.get(language);
        return isFavorite ? copy.favoriteRemove : copy.favoriteAdd;
    };
    const getFavoriteAria = (isFavorite, language) => {
        const copy = i18n.get(language);
        return isFavorite ? copy.favoriteRemoveAria : copy.favoriteAddAria;
    };
    const createMovieCard = (movie, isFavorite, language) => {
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
    const renderMovies = (moviesToRender, favoriteIds, language) => {
        activeLanguage = language;
        grid.innerHTML = "";
        emptyState.hidden = moviesToRender.length > 0;
        const fragment = document.createDocumentFragment();
        moviesToRender.forEach((movie) => {
            fragment.append(createMovieCard(movie, favoriteIds.includes(movie.id), language));
        });
        grid.append(fragment);
    };
    const renderLoading = (message) => {
        emptyState.hidden = true;
        grid.innerHTML = `
      <div class="loading-state">
        <span class="loading-dot"></span>
        <p>${message}</p>
      </div>
    `;
    };
    const renderFiltering = (message) => {
        emptyState.hidden = true;
        grid.innerHTML = `
      <div class="loading-state compact">
        <span class="loading-dot"></span>
        <p>${message}</p>
      </div>
    `;
    };
    const renderCatalogError = (copy) => {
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
    const renderServiceStatus = (statuses, language) => {
        const copy = i18n.get(language);
        const services = [
            "catalog",
            "reviews",
            "promotions"
        ];
        serviceStatus.setAttribute("aria-label", copy.serviceStatusTitle);
        serviceStatus.innerHTML = `
      <h3>${copy.serviceStatusTitle}</h3>
      <div class="service-list">
        ${services
            .map((serviceName) => {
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
    const renderPromotion = (promotions, promotionsAvailable, language) => {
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
    const fillReview = (review, isAvailable, language) => {
        const copy = i18n.get(language);
        const title = getRequiredElement("#modalReviewsTitle");
        const summary = getRequiredElement("#modalReviewsSummary");
        const highlight = getRequiredElement("#modalReviewsHighlight");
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
    const fillModal = (movie, isFavorite, language, review, isReviewsAvailable) => {
        const copy = i18n.get(language);
        const modalImage = getRequiredElement("#modalImage");
        modalImage.src = movie.image;
        modalImage.alt = `${copy.posterAlt} ${movie.title}`;
        getRequiredElement("#modalCategory").textContent =
            i18n.category(language, movie.categoryKey);
        getRequiredElement("#modalTitle").textContent = movie.title;
        getRequiredElement("#modalTagline").textContent =
            movie.tagline[language];
        getRequiredElement("#modalYear").textContent =
            movie.year.toString();
        getRequiredElement("#modalDuration").textContent =
            movie.duration;
        getRequiredElement("#modalRating").textContent =
            movie.rating;
        getRequiredElement("#modalDirector").textContent =
            movie.director;
        getRequiredElement("#modalDescription").textContent =
            movie.description[language];
        getRequiredElement("#modalCast").textContent =
            `${copy.castLabel}: ${movie.cast}`;
        fillReview(review, isReviewsAvailable, language);
        modalFavoriteButton.classList.toggle("is-favorite", isFavorite);
        modalFavoriteButton.textContent =
            getFavoriteLabel(isFavorite, language);
        modalFavoriteButton.setAttribute("aria-label", getFavoriteAria(isFavorite, language));
    };
    const openModal = (movie, isFavorite, language, review, isReviewsAvailable) => {
        activeMovie = movie;
        activeReview = review;
        reviewsAvailable = isReviewsAvailable;
        activeLanguage = language;
        fillModal(movie, isFavorite, language, review, isReviewsAvailable);
        modal.hidden = false;
        document.body.style.overflow = "hidden";
        closeModalButton.focus();
    };
    const closeModal = () => {
        modal.hidden = true;
        document.body.style.overflow = "";
        activeMovie = null;
        activeReview = undefined;
    };
    const updateModalFavorite = (isFavorite) => {
        if (activeMovie === null) {
            return;
        }
        modalFavoriteButton.classList.toggle("is-favorite", isFavorite);
        modalFavoriteButton.textContent =
            getFavoriteLabel(isFavorite, activeLanguage);
        modalFavoriteButton.setAttribute("aria-label", getFavoriteAria(isFavorite, activeLanguage));
    };
    const refreshModal = (isFavorite, language, review = activeReview, isReviewsAvailable = reviewsAvailable) => {
        if (activeMovie === null) {
            return;
        }
        activeLanguage = language;
        activeReview = review;
        reviewsAvailable = isReviewsAvailable;
        fillModal(activeMovie, isFavorite, language, review, isReviewsAvailable);
    };
    const getActiveMovieId = () => activeMovie === null ? null : activeMovie.id;
    const bindEvents = (handlers) => {
        onFavoriteToggle = handlers.onFavoriteToggle;
        grid.addEventListener("click", (event) => {
            if (!(event.target instanceof Element)) {
                return;
            }
            const retryButton = event.target.closest("[data-retry-catalog]");
            const favoriteButton = event.target.closest("[data-favorite]");
            const openButton = event.target.closest("[data-open]");
            if (retryButton !== null) {
                void handlers.onRetryCatalog().catch((error) => {
                    console.error("[Cinema Prisma] Error controlado al reintentar el catalogo:", error);
                });
            }
            if (favoriteButton !== null) {
                handlers.onFavoriteToggle(Number(favoriteButton.dataset.favorite));
            }
            if (openButton !== null) {
                handlers.onOpenMovie(Number(openButton.dataset.open));
            }
        });
        modalFavoriteButton.addEventListener("click", () => {
            if (activeMovie !== null && onFavoriteToggle !== null) {
                onFavoriteToggle(activeMovie.id);
            }
        });
        closeModalButton.addEventListener("click", closeModal);
        modal.addEventListener("click", (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });
        document.addEventListener("keydown", (event) => {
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
