import { createMovieFilterCache } from "./cache/movie-filter-cache.js";
import type { Language } from "./entities/language.type.js";
import type { Movie } from "./entities/movie.entity.js";
import type { MovieFilter } from "./entities/movie-filter.type.js";
import type { MovieId } from "./entities/movie-id.type.js";
import { favoritesStore } from "./favorites.js";
import { i18n } from "./i18n.js";
import { loadCinemaPlatform } from "./services/platform-loader.js";
import type { AppState } from "./types/app-state.interface.js";
import type { ApplyFiltersOptions } from "./types/apply-filters-options.interface.js";
import { movieUi } from "./ui.js";

const MOVIE_FILTERS: readonly MovieFilter[] = [
  "all",
  "action",
  "sciFi",
  "drama",
  "animation",
  "thriller",
  "favorites"
];

const isMovieFilter = (value: string | undefined): value is MovieFilter =>
  value !== undefined &&
  MOVIE_FILTERS.some((filter: MovieFilter): boolean => filter === value);

const getRequiredElement = <T extends Element>(selector: string): T => {
  const element = document.querySelector<T>(selector);
  if (element === null) {
    throw new Error(`Required DOM element not found: ${selector}`);
  }
  return element;
};

const storedLanguage = localStorage.getItem("cinema-prisma-language");
const initialLanguage: Language = storedLanguage === "en" ? "en" : "es";

const app = (() => {
  const filterButtons =
    document.querySelectorAll<HTMLButtonElement>(".filter-btn");
  const searchInput =
    getRequiredElement<HTMLInputElement>("#searchInput");
  const languageToggle =
    getRequiredElement<HTMLButtonElement>("#languageToggle");
  const favoriteCounter =
    getRequiredElement<HTMLButtonElement>("#favoriteCounter");
  const filterCache = createMovieFilterCache();

  const state: AppState = {
    activeFilter: "all",
    searchTerm: "",
    language: initialLanguage,
    movies: [],
    reviews: {},
    promotions: [],
    serviceStatus: {
      catalog: "pending",
      reviews: "pending",
      promotions: "pending"
    },
    catalogAvailable: false,
    reviewsAvailable: false,
    promotionsAvailable: false
  };

  let latestFilterRequestId = 0;

  const updateFavoriteCounter = (favoriteCount: number): void => {
    const copy = i18n.get(state.language);
    getRequiredElement<HTMLElement>("#favoriteCountValue").textContent =
      favoriteCount.toString();
    getRequiredElement<HTMLElement>("#favoriteCountLabel").textContent =
      copy.favoriteCounterLabel;
    favoriteCounter.setAttribute(
      "aria-label",
      `${copy.favoriteCounterAria}: ${favoriteCount}`
    );
  };

  const updateModalIfOpen = (): void => {
    const activeMovieId = movieUi.getActiveMovieId();
    if (activeMovieId === null) {
      return;
    }

    movieUi.refreshModal(
      favoritesStore.has(activeMovieId),
      state.language,
      state.reviews[activeMovieId],
      state.reviewsAvailable
    );
  };

  const applyLanguage = (): void => {
    const copy = i18n.get(state.language);
    document.documentElement.lang = state.language;
    document.title = copy.documentTitle;

    getRequiredElement<HTMLElement>("#mainNav").setAttribute(
      "aria-label",
      copy.navLabel
    );
    getRequiredElement<HTMLElement>("#ticketLink").textContent = copy.navLink;
    getRequiredElement<HTMLElement>("#heroEyebrow").textContent =
      copy.heroEyebrow;
    getRequiredElement<HTMLElement>("#heroTitle").textContent = copy.heroTitle;
    getRequiredElement<HTMLElement>("#heroCopy").textContent = copy.heroCopy;
    getRequiredElement<HTMLElement>("#toolbarSection").setAttribute(
      "aria-label",
      copy.toolbarLabel
    );
    getRequiredElement<HTMLElement>("#sectionKicker").textContent =
      copy.sectionKicker;
    getRequiredElement<HTMLElement>("#sectionTitle").textContent =
      copy.sectionTitle;
    searchInput.placeholder = copy.searchPlaceholder;
    getRequiredElement<HTMLElement>("#filtersSection").setAttribute(
      "aria-label",
      copy.filtersLabel
    );
    getRequiredElement<HTMLElement>("#emptyState").textContent =
      copy.emptyState;
    getRequiredElement<HTMLElement>("#closeModal").setAttribute(
      "aria-label",
      copy.closeModal
    );
    getRequiredElement<HTMLElement>("#modalYearLabel").textContent =
      copy.modalLabels.year;
    getRequiredElement<HTMLElement>("#modalDurationLabel").textContent =
      copy.modalLabels.duration;
    getRequiredElement<HTMLElement>("#modalRatingLabel").textContent =
      copy.modalLabels.rating;
    getRequiredElement<HTMLElement>("#modalDirectorLabel").textContent =
      copy.modalLabels.director;

    filterButtons.forEach((button: HTMLButtonElement): void => {
      const filter = button.dataset.filter;
      if (isMovieFilter(filter)) {
        button.textContent = copy.categories[filter];
      }
    });

    languageToggle.textContent = copy.switchText;
    languageToggle.setAttribute("aria-label", copy.switchLabel);
    movieUi.renderServiceStatus(state.serviceStatus, state.language);
    const promotionState =
      state.serviceStatus.promotions === "pending"
        ? "pending"
        : state.promotionsAvailable;
    movieUi.renderPromotion(
      state.promotions,
      promotionState,
      state.language
    );
    updateFavoriteCounter(favoritesStore.getAll().length);
    updateModalIfOpen();
  };

  const applyFilters = async (
    { showFilteringState = true }: ApplyFiltersOptions = {}
  ): Promise<void> => {
    if (!state.catalogAvailable) {
      return;
    }

    const requestId = ++latestFilterRequestId;
    const copy = i18n.get(state.language);
    const favoriteIds = favoritesStore.getAll();

    if (showFilteringState) {
      movieUi.renderFiltering(copy.filteringMovies);
    }

    try {
      const filteredMovies = await filterCache.filterMovies(state.movies, {
        category: state.activeFilter,
        searchTerm: state.searchTerm,
        favoriteIds,
        language: state.language
      });

      if (requestId !== latestFilterRequestId) {
        console.info(
          "[Cinema Prisma Race Control] Resultado antiguo descartado."
        );
        return;
      }

      movieUi.renderMovies(
        filteredMovies,
        favoritesStore.getAll(),
        state.language
      );
      updateFavoriteCounter(favoritesStore.getAll().length);
    } catch (error: unknown) {
      console.error(
        "[Cinema Prisma] Error controlado al filtrar peliculas:",
        error
      );
      if (requestId === latestFilterRequestId) {
        movieUi.renderMovies(
          [],
          favoritesStore.getAll(),
          state.language
        );
      }
    }
  };

  const loadPlatform = async (): Promise<void> => {
    const copy = i18n.get(state.language);
    latestFilterRequestId += 1;
    state.catalogAvailable = false;
    state.serviceStatus = {
      catalog: "pending",
      reviews: "pending",
      promotions: "pending"
    };

    movieUi.renderServiceStatus(state.serviceStatus, state.language);
    movieUi.renderPromotion([], "pending", state.language);
    movieUi.renderLoading(copy.loadingCatalog);

    const platform = await loadCinemaPlatform();
    state.movies = platform.movies;
    state.reviews = platform.reviews;
    state.promotions = platform.promotions;
    state.serviceStatus = platform.status;
    state.catalogAvailable = platform.catalogAvailable;
    state.reviewsAvailable =
      platform.status.reviews === "fulfilled";
    state.promotionsAvailable =
      platform.status.promotions === "fulfilled";

    filterCache.clearCache("catalog reloaded");
    movieUi.renderServiceStatus(state.serviceStatus, state.language);
    movieUi.renderPromotion(
      state.promotions,
      state.promotionsAvailable,
      state.language
    );

    if (!platform.catalogAvailable) {
      movieUi.renderCatalogError(i18n.get(state.language));
      updateFavoriteCounter(favoritesStore.getAll().length);
      return;
    }

    await applyFilters({ showFilteringState: false });
  };

  const setActiveFilter = (selectedButton: HTMLButtonElement): void => {
    const filter = selectedButton.dataset.filter;
    if (!isMovieFilter(filter)) {
      return;
    }

    filterButtons.forEach((button: HTMLButtonElement): void => {
      button.classList.remove("active");
    });
    selectedButton.classList.add("active");
    state.activeFilter = filter;
    void applyFilters();
  };

  const openMovie = (movieId: MovieId): void => {
    const movie = state.movies.find(
      (item: Movie): boolean => item.id === movieId
    );
    if (movie === undefined) {
      return;
    }

    movieUi.openModal(
      movie,
      favoritesStore.has(movieId),
      state.language,
      state.reviews[movieId],
      state.reviewsAvailable
    );
  };

  const toggleFavorite = (movieId: MovieId): void => {
    if (!Number.isSafeInteger(movieId) || movieId <= 0) {
      return;
    }

    const updatedFavorites = favoritesStore.toggle(movieId);
    filterCache.clearCache("favorites changed");
    movieUi.updateModalFavorite(updatedFavorites.includes(movieId));
    void applyFilters({ showFilteringState: false });
  };

  const toggleLanguage = (): void => {
    state.language = state.language === "es" ? "en" : "es";
    localStorage.setItem(
      "cinema-prisma-language",
      state.language
    );
    applyLanguage();
    void applyFilters({ showFilteringState: false });
  };

  const bindEvents = (): void => {
    filterButtons.forEach((button: HTMLButtonElement): void => {
      button.addEventListener("click", (): void => {
        setActiveFilter(button);
      });
    });

    searchInput.addEventListener("input", (_event: Event): void => {
      state.searchTerm = searchInput.value;
      void applyFilters();
    });

    languageToggle.addEventListener("click", toggleLanguage);

    favoriteCounter.addEventListener("click", (): void => {
      const favoritesButton =
        getRequiredElement<HTMLButtonElement>(
          '[data-filter="favorites"]'
        );
      setActiveFilter(favoritesButton);
    });

    movieUi.bindEvents({
      onOpenMovie: openMovie,
      onFavoriteToggle: toggleFavorite,
      onRetryCatalog: loadPlatform
    });
  };

  const init = async (): Promise<void> => {
    applyLanguage();
    bindEvents();
    await loadPlatform();
  };

  return {
    init
  };
})();

document.addEventListener(
  "DOMContentLoaded",
  (_event: Event): void => {
    void app.init().catch((error: unknown): void => {
      console.error(
        "[Cinema Prisma] Error inesperado durante la inicializacion:",
        error
      );
    });
  }
);
