const translations = {
    es: {
        documentTitle: "Cartelera de Cine",
        navLabel: "Navegacion principal",
        navLink: "Ver cartelera",
        switchLabel: "Cambiar idioma a ingles",
        switchText: "EN",
        favoriteCounterLabel: "favoritos",
        favoriteCounterAria: "Ver peliculas favoritas",
        heroEyebrow: "Estrenos, clasicos y funciones destacadas",
        heroTitle: "Cartelera de cine para elegir tu proxima pelicula",
        heroCopy: "Explora peliculas por categoria, revisa su duracion y guarda tus favoritas para decidir que ver despues.",
        toolbarLabel: "Filtros de cartelera",
        sectionKicker: "Cartelera",
        sectionTitle: "Peliculas disponibles",
        searchPlaceholder: "Buscar por nombre, director o reparto",
        filtersLabel: "Categorias",
        emptyState: "No se encontraron peliculas con esos filtros.",
        loadingCatalog: "Cargando cartelera...",
        filteringMovies: "Filtrando peliculas...",
        catalogError: "No fue posible cargar el catalogo.",
        retry: "Reintentar",
        retryCatalogAria: "Reintentar carga del catalogo",
        detailsButton: "Ver detalles",
        favoriteAdd: "Agregar a favoritos",
        favoriteRemove: "En favoritos",
        favoriteAddAria: "Agregar a favoritos",
        favoriteRemoveAria: "Quitar de favoritos",
        closeModal: "Cerrar modal",
        posterAlt: "Poster de",
        castLabel: "Reparto",
        promotionsFallback: "Promociones no disponibles. El catalogo continua activo.",
        reviewsTitle: "Resenas",
        reviewsAvailable: "resenas de usuarios",
        reviewsAverage: "Promedio",
        reviewsHighlight: "Comentario destacado",
        reviewsUnavailable: "Resenas no disponibles",
        serviceStatusTitle: "Estado de servicios",
        serviceLabels: {
            catalog: "Catalogo",
            reviews: "Resenas",
            promotions: "Promociones"
        },
        serviceStates: {
            pending: "Cargando",
            fulfilled: "Disponible",
            rejected: "No disponible"
        },
        modalLabels: {
            year: "Ano",
            duration: "Duracion",
            rating: "Clasificacion",
            director: "Director"
        },
        categories: {
            all: "Todas",
            action: "Accion",
            sciFi: "Ciencia ficcion",
            drama: "Drama",
            animation: "Animacion",
            thriller: "Thriller",
            favorites: "Favoritos"
        }
    },
    en: {
        documentTitle: "Movie Showtimes",
        navLabel: "Main navigation",
        navLink: "View showtimes",
        switchLabel: "Switch language to Spanish",
        switchText: "ES",
        favoriteCounterLabel: "favorites",
        favoriteCounterAria: "View favorite movies",
        heroEyebrow: "Premieres, classics and featured screenings",
        heroTitle: "Movie showtimes for choosing your next film",
        heroCopy: "Explore movies by category, check their runtime and save your favorites to decide what to watch later.",
        toolbarLabel: "Showtime filters",
        sectionKicker: "Now showing",
        sectionTitle: "Available movies",
        searchPlaceholder: "Search by title, director or cast",
        filtersLabel: "Categories",
        emptyState: "No movies were found with those filters.",
        loadingCatalog: "Loading movie listings...",
        filteringMovies: "Filtering movies...",
        catalogError: "The catalog could not be loaded.",
        retry: "Retry",
        retryCatalogAria: "Retry catalog loading",
        detailsButton: "View details",
        favoriteAdd: "Add to favorites",
        favoriteRemove: "In favorites",
        favoriteAddAria: "Add to favorites",
        favoriteRemoveAria: "Remove from favorites",
        closeModal: "Close modal",
        posterAlt: "Poster for",
        castLabel: "Cast",
        promotionsFallback: "Promotions unavailable. The catalog remains active.",
        reviewsTitle: "Reviews",
        reviewsAvailable: "user reviews",
        reviewsAverage: "Average",
        reviewsHighlight: "Featured comment",
        reviewsUnavailable: "Reviews unavailable",
        serviceStatusTitle: "Service status",
        serviceLabels: {
            catalog: "Catalog",
            reviews: "Reviews",
            promotions: "Promotions"
        },
        serviceStates: {
            pending: "Loading",
            fulfilled: "Available",
            rejected: "Unavailable"
        },
        modalLabels: {
            year: "Year",
            duration: "Runtime",
            rating: "Rating",
            director: "Director"
        },
        categories: {
            all: "All",
            action: "Action",
            sciFi: "Science fiction",
            drama: "Drama",
            animation: "Animation",
            thriller: "Thriller",
            favorites: "Favorites"
        }
    }
};
const get = (language) => translations[language];
const category = (language, categoryKey) => translations[language].categories[categoryKey];
export const i18n = {
    get,
    category
};
