# Cinema Prisma

Cinema Prisma es una cartelera de cine construida con HTML, CSS y TypeScript
estricto. Funciona directamente en el navegador mediante módulos ESM, sin
frameworks, bundlers, backend ni API real.

El proyecto usa una arquitectura frontend por capas y conserva la carga
concurrente resiliente, filtros, buscador, favoritos persistentes, modal,
internacionalización, caché privada y control de estados de carrera.

## Requisitos

- Node.js y npm.
- TypeScript se instala como dependencia de desarrollo del proyecto.

Instalar las dependencias:

```bash
npm install
```

Comprobar la versión instalada:

```bash
npx tsc --version
```

## Compilar

Desde la raíz del proyecto:

```bash
npx tsc
```

TypeScript lee `src/**/*.ts` y genera JavaScript ESM en `dist/`. La
configuración activa `strict`, `noImplicitAny` y `noEmitOnError`; por tanto, una
compilación correcta termina con código de salida `0` y sin diagnósticos.

También se puede usar:

```bash
npm run build
```

## Ejecutar la aplicación compilada

Primero ejecutar `npx tsc`. Después iniciar cualquier servidor estático desde
la raíz. Por ejemplo:

```bash
python -m http.server 5500
```

En Windows también puede usarse `py -m http.server 5500`. Otra opción es Live
Server. Abrir:

```text
http://localhost:5500
```

No debe abrirse `index.html` con el protocolo `file://`, porque los módulos ESM
requieren un servidor. `index.html` carga exclusivamente `./dist/app.js`; el
navegador nunca ejecuta archivos `.ts`.

## Estructura

```text
prueba/
├── index.html
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
├── css/
│   └── styles.css
├── src/
│   ├── app.ts
│   ├── favorites.ts
│   ├── i18n.ts
│   ├── movies-data.ts
│   ├── ui.ts
│   ├── cache/
│   │   ├── movie-filter-cache.interface.ts
│   │   ├── movie-filter-cache.ts
│   │   └── movie-filter-criteria.interface.ts
│   ├── config/
│   │   ├── simulation-config.interface.ts
│   │   └── simulation-config.ts
│   ├── dtos/
│   │   ├── localized-text.dto.ts
│   │   ├── movie.dto.ts
│   │   ├── promotion.dto.ts
│   │   ├── review.dto.ts
│   │   └── reviews-payload.dto.ts
│   ├── entities/
│   │   ├── controlled-service-error.interface.ts
│   │   ├── language.type.ts
│   │   ├── localized-text.entity.ts
│   │   ├── movie-category.type.ts
│   │   ├── movie.entity.ts
│   │   ├── movie-filter.type.ts
│   │   ├── movie-id.type.ts
│   │   ├── platform-errors.type.ts
│   │   ├── platform-load-result.interface.ts
│   │   ├── promotion.entity.ts
│   │   ├── review.entity.ts
│   │   ├── reviews-by-movie-id.type.ts
│   │   ├── service-name.type.ts
│   │   ├── service-state.type.ts
│   │   └── service-statuses.type.ts
│   ├── mappers/
│   │   ├── movie-collection.mapper.ts
│   │   ├── movie.mapper.ts
│   │   ├── promotion-collection.mapper.ts
│   │   ├── promotion.mapper.ts
│   │   ├── review.mapper.ts
│   │   └── reviews-payload.mapper.ts
│   ├── services/
│   │   ├── movie-service.ts
│   │   ├── platform-loader.ts
│   │   ├── promotion-service.ts
│   │   └── review-service.ts
│   └── types/
│       ├── app-state.interface.ts
│       ├── apply-filters-options.interface.ts
│       ├── movie-ui-handlers.interface.ts
│       ├── promotion-availability.type.ts
│       └── translation-copy.interface.ts
└── dist/
    └── JavaScript ESM generado por TypeScript
```

`src` es la fuente editable y tipada. `dist` es salida generada: no debe
editarse manualmente.

## Arquitectura por capas

El flujo real de datos es:

```text
Servicio → DTO crudo → Mapper → Entidad de dominio → UI
```

- API/Service: simula latencia y errores, y devuelve promesas tipadas con DTO.
  No conoce el DOM ni produce entidades saneadas.
- DTO: describe exactamente las respuestas crudas. El catálogo devuelve
  `MovieDto[]`, reseñas devuelve `ReviewsPayloadDto` indexado por ID de película
  y promociones devuelve `PromotionDto[]`.
- Mapper: limpia texto, normaliza valores, aplica respaldos seguros y crea
  entidades sin modificar el DTO.
- Domain/UI: `Movie`, `Review` y `Promotion` son los datos seguros usados por la
  aplicación, filtros, favoritos, modal y renderizado.

`platform-loader.ts` es el punto de unión: recibe DTO de los tres servicios,
usa los mappers y entrega un `PlatformLoadResult` tipado a `app.ts`.

Cada contrato público vive en un archivo propio. No se utilizan archivos
`index.ts` para reexportar modelos: todos los consumidores importan
directamente desde el archivo que declara el DTO, entidad, tipo, interfaz o
mapper.

## Carga concurrente y resiliencia

Los tres servicios se inician juntos:

```ts
await Promise.allSettled([
  fetchMovies(),
  fetchReviews(),
  fetchPromotions()
]);
```

- Catálogo: servicio principal. Si falla, se muestra un error recuperable y el
  botón `Reintentar`.
- Reseñas: servicio secundario. Si falla, el modal muestra el fallback de
  reseñas.
- Promociones: servicio secundario. Si falla, se muestra un banner de fallback.
- Todos los rechazos se analizan y se convierten en errores controlados.

El estado de cada servicio (`pending`, `fulfilled` o `rejected`) se muestra en
la interfaz y permite demostrar visualmente `Promise.allSettled`.

## Forzar errores simulados

Editar `src/config/simulation-config.ts` y volver a ejecutar `npx tsc`.

Para una demostración determinista:

```ts
randomFailuresEnabled: false
```

Casos disponibles:

```ts
forceCatalogError: true
forceReviewsError: true
forcePromotionsError: true
```

Las probabilidades aleatorias de reseñas y promociones se controlan con
`reviewFailureProbability` y `promotionFailureProbability`.

### Matriz recomendada

| Caso | Catálogo | Reseñas | Promociones |
|---|---:|---:|---:|
| Todo disponible | `false` | `false` | `false` |
| Falla reseñas | `false` | `true` | `false` |
| Falla promociones | `false` | `false` | `true` |
| Fallan secundarios | `false` | `true` | `true` |
| Falla catálogo | `true` | `false` | `false` |

Después de cada cambio:

```bash
npx tsc
```

Recargar el navegador y observar el estado de servicios, los fallbacks o el
botón `Reintentar`.

## Caché privada mediante clausura

`createMovieFilterCache()` conserva un `Map` privado al que solo se accede por:

- `filterMovies()`
- `clearCache()`
- `getCacheInfo()`

Para demostrarlo:

1. Abrir la consola del navegador.
2. Elegir `Acción`: aparece `MISS` y un retardo artificial.
3. Elegir `Todas`.
4. Volver a `Acción`: aparece `HIT` y la respuesta es inmediata.

Los favoritos forman parte de la clave. Cuando cambian, la aplicación invalida
la caché para impedir resultados obsoletos.

## Control de estados de carrera

`app.ts` incrementa `latestFilterRequestId` con cada filtro o búsqueda. Una
respuesta asíncrona solo puede renderizar si su identificador sigue siendo el
más reciente.

Para demostrarlo:

1. Cambiar rápidamente entre varios filtros o escribir rápidamente.
2. Revisar la consola.
3. Confirmar el mensaje:

```text
[Cinema Prisma Race Control] Resultado antiguo descartado.
```

El último criterio elegido debe permanecer en pantalla.

## Favoritos e internacionalización

Los favoritos se guardan en `localStorage` como `MovieId[]`. El resultado de
`JSON.parse` se trata como `unknown` y pasa por un type guard; datos corruptos
producen una lista vacía segura.

Los idiomas admitidos son la unión literal `"es" | "en"`. Las claves de
categorías, estados y traducciones están tipadas para evitar índices dinámicos
inseguros.

## Lista de comprobación

1. Ejecutar `npx tsc` y confirmar código `0` sin errores.
2. Confirmar que no hay `.js` fuente dentro de `src`.
3. Confirmar que `index.html` carga `./dist/app.js`.
4. Abrir la aplicación desde un servidor estático.
5. Probar catálogo, filtros, búsqueda, favoritos y persistencia.
6. Abrir y cerrar el modal; comprobar reseñas.
7. Cambiar entre español e inglés.
8. Probar la matriz de fallos.
9. Confirmar `MISS`, luego `HIT`.
10. Cambiar filtros rápidamente y confirmar descarte de respuestas antiguas.
