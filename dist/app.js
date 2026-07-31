import { createMovieFilterCache } from "./cache/movie-filter-cache.js";
import { favoritesStore } from "./favorites.js";
import { i18n } from "./i18n.js";
import { loadCinemaPlatform } from "./services/platform-loader.js";
import { movieUi } from "./ui.js";
const MOVIE_FILTERS = [
    "all",
    "action",
    "sciFi",
    "drama",
    "animation",
    "thriller",
    "favorites"
];
const isMovieFilter = (value) => value !== undefined &&
    MOVIE_FILTERS.some((filter) => filter === value);
const getRequiredElement = (selector) => {
    const element = document.querySelector(selector);
    if (element === null) {
        throw new Error(`Required DOM element not found: ${selector}`);
    }
    return element;
};
const storedLanguage = localStorage.getItem("cinema-prisma-language");
const initialLanguage = storedLanguage === "en" ? "en" : "es";
const app = (() => {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const searchInput = getRequiredElement("#searchInput");
    const languageToggle = getRequiredElement("#languageToggle");
    const favoriteCounter = getRequiredElement("#favoriteCounter");
    const filterCache = createMovieFilterCache();
    const state = {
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
    const updateFavoriteCounter = (favoriteCount) => {
        const copy = i18n.get(state.language);
        getRequiredElement("#favoriteCountValue").textContent =
            favoriteCount.toString();
        getRequiredElement("#favoriteCountLabel").textContent =
            copy.favoriteCounterLabel;
        favoriteCounter.setAttribute("aria-label", `${copy.favoriteCounterAria}: ${favoriteCount}`);
    };
    const updateModalIfOpen = () => {
        const activeMovieId = movieUi.getActiveMovieId();
        if (activeMovieId === null) {
            return;
        }
        movieUi.refreshModal(favoritesStore.has(activeMovieId), state.language, state.reviews[activeMovieId], state.reviewsAvailable);
    };
    const applyLanguage = () => {
        const copy = i18n.get(state.language);
        document.documentElement.lang = state.language;
        document.title = copy.documentTitle;
        getRequiredElement("#mainNav").setAttribute("aria-label", copy.navLabel);
        getRequiredElement("#ticketLink").textContent = copy.navLink;
        getRequiredElement("#heroEyebrow").textContent =
            copy.heroEyebrow;
        getRequiredElement("#heroTitle").textContent = copy.heroTitle;
        getRequiredElement("#heroCopy").textContent = copy.heroCopy;
        getRequiredElement("#toolbarSection").setAttribute("aria-label", copy.toolbarLabel);
        getRequiredElement("#sectionKicker").textContent =
            copy.sectionKicker;
        getRequiredElement("#sectionTitle").textContent =
            copy.sectionTitle;
        searchInput.placeholder = copy.searchPlaceholder;
        getRequiredElement("#filtersSection").setAttribute("aria-label", copy.filtersLabel);
        getRequiredElement("#emptyState").textContent =
            copy.emptyState;
        getRequiredElement("#closeModal").setAttribute("aria-label", copy.closeModal);
        getRequiredElement("#modalYearLabel").textContent =
            copy.modalLabels.year;
        getRequiredElement("#modalDurationLabel").textContent =
            copy.modalLabels.duration;
        getRequiredElement("#modalRatingLabel").textContent =
            copy.modalLabels.rating;
        getRequiredElement("#modalDirectorLabel").textContent =
            copy.modalLabels.director;
        filterButtons.forEach((button) => {
            const filter = button.dataset.filter;
            if (isMovieFilter(filter)) {
                button.textContent = copy.categories[filter];
            }
        });
        languageToggle.textContent = copy.switchText;
        languageToggle.setAttribute("aria-label", copy.switchLabel);
        movieUi.renderServiceStatus(state.serviceStatus, state.language);
        const promotionState = state.serviceStatus.promotions === "pending"
            ? "pending"
            : state.promotionsAvailable;
        movieUi.renderPromotion(state.promotions, promotionState, state.language);
        updateFavoriteCounter(favoritesStore.getAll().length);
        updateModalIfOpen();
    };
    const applyFilters = async ({ showFilteringState = true } = {}) => {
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
                console.info("[Cinema Prisma Race Control] Resultado antiguo descartado.");
                return;
            }
            movieUi.renderMovies(filteredMovies, favoritesStore.getAll(), state.language);
            updateFavoriteCounter(favoritesStore.getAll().length);
        }
        catch (error) {
            console.error("[Cinema Prisma] Error controlado al filtrar peliculas:", error);
            if (requestId === latestFilterRequestId) {
                movieUi.renderMovies([], favoritesStore.getAll(), state.language);
            }
        }
    };
    const loadPlatform = async () => {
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
        movieUi.renderPromotion(state.promotions, state.promotionsAvailable, state.language);
        if (!platform.catalogAvailable) {
            movieUi.renderCatalogError(i18n.get(state.language));
            updateFavoriteCounter(favoritesStore.getAll().length);
            return;
        }
        await applyFilters({ showFilteringState: false });
    };
    const setActiveFilter = (selectedButton) => {
        const filter = selectedButton.dataset.filter;
        if (!isMovieFilter(filter)) {
            return;
        }
        filterButtons.forEach((button) => {
            button.classList.remove("active");
        });
        selectedButton.classList.add("active");
        state.activeFilter = filter;
        void applyFilters();
    };
    const openMovie = (movieId) => {
        const movie = state.movies.find((item) => item.id === movieId);
        if (movie === undefined) {
            return;
        }
        movieUi.openModal(movie, favoritesStore.has(movieId), state.language, state.reviews[movieId], state.reviewsAvailable);
    };
    const toggleFavorite = (movieId) => {
        if (!Number.isSafeInteger(movieId) || movieId <= 0) {
            return;
        }
        const updatedFavorites = favoritesStore.toggle(movieId);
        filterCache.clearCache("favorites changed");
        movieUi.updateModalFavorite(updatedFavorites.includes(movieId));
        void applyFilters({ showFilteringState: false });
    };
    const toggleLanguage = () => {
        state.language = state.language === "es" ? "en" : "es";
        localStorage.setItem("cinema-prisma-language", state.language);
        applyLanguage();
        void applyFilters({ showFilteringState: false });
    };
    const bindEvents = () => {
        filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                setActiveFilter(button);
            });
        });
        searchInput.addEventListener("input", (_event) => {
            state.searchTerm = searchInput.value;
            void applyFilters();
        });
        languageToggle.addEventListener("click", toggleLanguage);
        favoriteCounter.addEventListener("click", () => {
            const favoritesButton = getRequiredElement('[data-filter="favorites"]');
            setActiveFilter(favoritesButton);
        });
        movieUi.bindEvents({
            onOpenMovie: openMovie,
            onFavoriteToggle: toggleFavorite,
            onRetryCatalog: loadPlatform
        });
    };
    const init = async () => {
        applyLanguage();
        bindEvents();
        await loadPlatform();
    };
    return {
        init
    };
})();
document.addEventListener("DOMContentLoaded", (_event) => {
    void app.init().catch((error) => {
        console.error("[Cinema Prisma] Error inesperado durante la inicializacion:", error);
    });
});
